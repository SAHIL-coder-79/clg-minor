"""
Skill Gap Analysis Service
===========================
Compares a student's profile against an ideal placement-ready candidate.
Uses balanced, normalized scoring across all 12 features to ensure
no single feature dominates the analysis.

Returns:
  - Missing skills (binary features the student lacks)
  - Weak areas (continuous features below threshold)
  - Improvement priorities (ranked by gap severity × feature importance)
"""

import logging
from typing import Dict, List, Any

import numpy as np

from app.services.ml_service import MLService
from app.schemas.prediction import PredictionRequest
from app.services.recommendation_service import RecommendationService

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────
# Ideal Candidate Profile
# ─────────────────────────────────────────────────────────────
# Derived from top-performing students in the training data.
# Each value represents the benchmark for a strong candidate.
IDEAL_PROFILE = {
    "cgpa":           {"value": 8.5,  "max": 10.0,  "label": "Academic GPA",        "category": "academics"},
    "backlogs":       {"value": 0,    "max": 20,    "label": "Academic Backlogs",    "category": "academics",    "inverse": True},
    "internships":    {"value": 2,    "max": 10,    "label": "Internships",          "category": "experience"},
    "projects":       {"value": 4,    "max": 10,    "label": "Major Projects",       "category": "experience"},
    "tech_skills":    {"value": 8,    "max": 10,    "label": "Technical Skills",     "category": "skills"},
    "comm_skills":    {"value": 7,    "max": 10,    "label": "Communication",        "category": "soft_skills"},
    "apt_skills":     {"value": 8,    "max": 10,    "label": "Aptitude Score",       "category": "skills"},
    "certifications": {"value": 3,    "max": 10,    "label": "Professional Certs",   "category": "skills"},
    "workshops":      {"value": 2,    "max": 10,    "label": "Skill Workshops",      "category": "skills"},
    "coding_score":   {"value": 80.0, "max": 100.0, "label": "Coding Proficiency",   "category": "skills"},
    "hackathon":      {"value": 1,    "max": 1,     "label": "Hackathon Experience", "category": "experience",   "binary": True},
    "leadership":     {"value": 1,    "max": 1,     "label": "Leadership Role",      "category": "soft_skills",  "binary": True},
}

# ─────────────────────────────────────────────────────────────
# Balanced Feature Weights
# ─────────────────────────────────────────────────────────────
# Weights are intentionally constrained so that:
#   • No single feature exceeds ~12% of total weight
#   • Each category (academics, skills, experience, soft_skills) 
#     contributes meaningfully
#   • Sum of weights = 1.0 for easy percentage calculations
_RAW_WEIGHTS = {
    "cgpa":           10,
    "backlogs":        8,
    "internships":     9,
    "projects":        9,
    "tech_skills":    10,
    "comm_skills":     8,
    "apt_skills":      9,
    "certifications":  7,
    "workshops":       6,
    "coding_score":   10,
    "hackathon":       7,
    "leadership":      7,
}
_TOTAL_W = sum(_RAW_WEIGHTS.values())
FEATURE_WEIGHTS: Dict[str, float] = {k: v / _TOTAL_W for k, v in _RAW_WEIGHTS.items()}


# ─────────────────────────────────────────────────────────────
# Severity Thresholds
# ─────────────────────────────────────────────────────────────
SEVERITY_CRITICAL  = 0.6   # gap_ratio >= 60% → critical
SEVERITY_HIGH      = 0.40  # gap_ratio >= 40% → high
SEVERITY_MODERATE  = 0.20  # gap_ratio >= 20% → moderate
# Below 20% → low (minor polish needed)


class SkillGapService:
    """Stateless service for analysing skill gaps in student profiles."""

    # ── public API ────────────────────────────────────────────

    def analyze(self, user_data: Dict[str, Any], ml_service: MLService) -> Dict[str, Any]:
        """
        Run a full skill-gap analysis, including a placement prediction.

        Parameters
        ----------
        user_data : dict
            Must contain the 12 prediction features.
        ml_service : MLService
            The ML backend for prediction and XAI insights.

        Returns
        -------
        dict with unified prediction and gap analysis.
        """
        # 1. Prediction (ML Service)
        prediction_req = PredictionRequest(**user_data)
        prediction_res = ml_service.predict(prediction_req)

        # 2. Gap analysis (Internal scoring engine)
        feature_details = self._compute_feature_details(user_data)
        missing_skills = self._extract_missing_skills(feature_details)
        weak_areas = self._extract_weak_areas(feature_details)
        priorities = self._build_priorities(feature_details, missing_skills, weak_areas)
        category_scores = self._compute_category_scores(feature_details)
        
        # Use ML readiness score for overall consistency
        overall = prediction_res.readiness_score

        # ── Recommendations ───────────────────────────────────
        rec_service = RecommendationService()
        recommendations = rec_service.generate_recommendations(priorities, overall)

        # ── Risk Assessment ───────────────────────────────────
        risk_assessment = self._compute_risk_level(overall, feature_details, priorities)

        return {
            "prediction": prediction_res.prediction,
            "placement_probability": prediction_res.placement_probability,
            "confidence": prediction_res.confidence,
            "readiness_score": prediction_res.readiness_score,
            "model_comparison": prediction_res.model_comparison,
            "feature_contributions": prediction_res.feature_contributions,
            "overall_readiness": round(overall, 2),
            "risk_assessment": risk_assessment,
            "missing_skills": missing_skills,
            "weak_areas": weak_areas,
            "improvement_priorities": priorities,
            "category_scores": category_scores,
            "feature_details": feature_details,
            "recommendations": recommendations,
        }

    # ── internal methods ──────────────────────────────────────

    def _compute_risk_level(
        self,
        overall: float,
        details: List[Dict],
        priorities: List[Dict]
    ) -> Dict[str, Any]:
        """
        Classify placement risk using balanced, synergistic logic.
        Considers overall score and specific 'deal-breaker' combinations.
        """
        warnings = []
        
        # 1. Gather critical metrics
        backlogs = next(d["user_value"] for d in details if d["feature"] == "backlogs")
        gpa = next(d["user_value"] for d in details if d["feature"] == "cgpa")
        tech_score = next(d["user_value"] for d in details if d["feature"] == "tech_skills")
        has_critical_gap = any(p["severity"] == "critical" for p in priorities[:3])

        # 2. Risk Logic (Balanced Evaluation)
        
        # --- High Risk Conditions ---
        if overall < 45:
            level = "High Risk"
            reason = "Your overall readiness score is below the safe threshold for placements."
            warnings.append("Low overall readiness score.")
        elif backlogs >= 3 and overall < 60:
            level = "High Risk"
            reason = "A high backlog count combined with average readiness significantly reduces eligibility."
            warnings.append(f"High backlogs ({backlogs}) limiting eligibility.")
        elif gpa < 6.5 and tech_score < 5:
            level = "High Risk"
            reason = "Low academic GPA combined with weak technical skills is a high-risk factor."
            warnings.append("Combination of low GPA and weak tech skills.")
        
        # --- Medium Risk Conditions ---
        elif overall < 70 or has_critical_gap:
            level = "Moderate"
            reason = "You have the foundation, but critical gaps in priority areas need immediate attention."
            if has_critical_gap:
                warnings.append("Critical gaps found in high-impact features.")
            if overall < 70:
                warnings.append("Readiness score is in the moderate range.")
        
        # --- Low Risk Conditions ---
        else:
            level = "Low Risk"
            reason = "You meet or exceed benchmarks across all major categories. Maintain this momentum!"

        # Assign colors and finalize
        color_map = {
            "High Risk": "#f43f5e",   # rose-500
            "Moderate": "#f59e0b", # amber-500
            "Low Risk": "#10b981"     # emerald-500
        }

        return {
            "risk_level": level,
            "reason": reason,
            "color_code": color_map[level],
            "risk_factors": warnings if warnings else ["None — Profile looks stable."]
        }

    def _normalize(self, feature: str, raw_value: float) -> float:
        """
        Normalize a feature value to [0, 1] relative to the ideal.
        For 'inverse' features (like backlogs), lower is better.
        """
        meta = IDEAL_PROFILE[feature]
        ideal = meta["value"]
        max_val = meta["max"]

        if meta.get("inverse"):
            # 0 backlogs = 1.0 (perfect), 20 backlogs = 0.0
            return max(1.0 - (raw_value / max_val), 0.0)

        if meta.get("binary"):
            return 1.0 if raw_value >= ideal else 0.0

        # Continuous features: ratio of user value to ideal, capped at 1.0
        if ideal == 0:
            return 1.0
        return min(raw_value / ideal, 1.0)

    def _gap_ratio(self, normalized_score: float) -> float:
        """How far the student is from full readiness (0 = perfect, 1 = worst)."""
        return round(1.0 - normalized_score, 4)

    def _classify_severity(self, gap: float) -> str:
        if gap >= SEVERITY_CRITICAL:
            return "critical"
        elif gap >= SEVERITY_HIGH:
            return "high"
        elif gap >= SEVERITY_MODERATE:
            return "moderate"
        return "low"

    def _compute_feature_details(self, user_data: Dict) -> List[Dict[str, Any]]:
        details = []
        for feature, meta in IDEAL_PROFILE.items():
            raw = user_data.get(feature, 0)
            norm = self._normalize(feature, raw)
            gap = self._gap_ratio(norm)
            weight = FEATURE_WEIGHTS[feature]

            details.append({
                "feature": feature,
                "label": meta["label"],
                "category": meta["category"],
                "user_value": raw,
                "ideal_value": meta["value"],
                "max_value": meta["max"],
                "normalized_score": round(norm, 4),
                "gap_ratio": gap,
                "severity": self._classify_severity(gap),
                "weight": round(weight, 4),
                "weighted_gap": round(gap * weight, 4),
                "is_binary": meta.get("binary", False),
                "is_inverse": meta.get("inverse", False),
            })
        return details

    def _extract_missing_skills(self, details: List[Dict]) -> List[Dict[str, Any]]:
        """Identify binary features the user has NOT achieved."""
        missing = []
        for d in details:
            if d["is_binary"] and d["normalized_score"] < 1.0:
                missing.append({
                    "skill": d["label"],
                    "feature": d["feature"],
                    "impact": round(d["weight"] * 100, 2),
                    "recommendation": self._get_recommendation(d["feature"], is_missing=True),
                })
        return missing

    def _extract_weak_areas(self, details: List[Dict]) -> List[Dict[str, Any]]:
        """
        Features (non-binary) where the student scores below the ideal
        and the gap is at least 'moderate'.
        """
        weak = []
        for d in details:
            if d["is_binary"]:
                continue
            if d["gap_ratio"] >= SEVERITY_MODERATE:
                weak.append({
                    "area": d["label"],
                    "feature": d["feature"],
                    "category": d["category"],
                    "current": d["user_value"],
                    "ideal": d["ideal_value"],
                    "gap_percent": round(d["gap_ratio"] * 100, 1),
                    "severity": d["severity"],
                    "recommendation": self._get_recommendation(d["feature"]),
                })
        # Sort by gap descending
        weak.sort(key=lambda x: x["gap_percent"], reverse=True)
        return weak

    def _build_priorities(
        self,
        details: List[Dict],
        missing: List[Dict],
        weak: List[Dict],
    ) -> List[Dict[str, Any]]:
        """
        Rank improvements by (gap × weight) — the *impact-adjusted gap*.
        This ensures the priority list reflects both how weak an area is
        AND how important that area is for placement success.
        """
        scoreboard: List[Dict[str, Any]] = []

        for d in details:
            if d["gap_ratio"] < 0.05:      # effectively at ideal
                continue

            impact_score = d["weighted_gap"]
            scoreboard.append({
                "rank": 0,  # filled after sort
                "area": d["label"],
                "feature": d["feature"],
                "category": d["category"],
                "severity": d["severity"],
                "gap_percent": round(d["gap_ratio"] * 100, 1),
                "impact_score": round(impact_score * 100, 2),
                "current": d["user_value"],
                "target": d["ideal_value"],
                "recommendation": self._get_recommendation(
                    d["feature"],
                    is_missing=d["is_binary"] and d["normalized_score"] < 1.0,
                ),
            })

        # Sort by impact_score descending (highest-impact gap first)
        scoreboard.sort(key=lambda x: x["impact_score"], reverse=True)
        for idx, item in enumerate(scoreboard, 1):
            item["rank"] = idx

        return scoreboard

    def _compute_category_scores(self, details: List[Dict]) -> Dict[str, Any]:
        """
        Aggregate normalised scores per category (academics, skills,
        experience, soft_skills) using their respective weights.
        """
        categories: Dict[str, Dict] = {}
        for d in details:
            cat = d["category"]
            if cat not in categories:
                categories[cat] = {"weighted_sum": 0.0, "weight_total": 0.0, "features": []}
            categories[cat]["weighted_sum"] += d["normalized_score"] * d["weight"]
            categories[cat]["weight_total"] += d["weight"]
            categories[cat]["features"].append(d["label"])

        result = {}
        for cat, agg in categories.items():
            score = (agg["weighted_sum"] / agg["weight_total"] * 100) if agg["weight_total"] else 0
            result[cat] = {
                "score": round(score, 1),
                "features": agg["features"],
                "status": "strong" if score >= 75 else "average" if score >= 50 else "needs_work",
            }
        return result

    def _compute_overall_readiness(self, details: List[Dict]) -> float:
        """Weighted average of all normalised scores → 0-100 scale."""
        total = sum(d["normalized_score"] * d["weight"] for d in details)
        return total * 100  # weights already sum to 1.0

    # ── recommendation engine ─────────────────────────────────

    @staticmethod
    def _get_recommendation(feature: str, is_missing: bool = False) -> str:
        """Return actionable, feature-specific advice."""
        recs = {
            "cgpa": "Focus on improving academic performance. Attend extra tutorials, form study groups, and target subjects with the lowest grades first.",
            "backlogs": "Clear existing backlogs as a top priority. Create a focused study plan with dedicated hours for each pending subject.",
            "internships": "Apply to internship programs on LinkedIn, Internshala, and company career pages. Even 1-month virtual internships add significant value.",
            "projects": "Build 2-3 substantial projects using in-demand technologies (e.g., full-stack web apps, ML models, mobile apps). Host them on GitHub with proper documentation.",
            "tech_skills": "Strengthen core CS fundamentals (DSA, OOP, DBMS, OS). Practice daily on LeetCode or HackerRank. Learn at least one framework deeply.",
            "comm_skills": "Join a speaking club (Toastmasters, debate society). Practice mock interviews with peers. Focus on structured communication (STAR method).",
            "apt_skills": "Practice quantitative aptitude, logical reasoning, and verbal ability daily using platforms like IndiaBix or PrepInsta.",
            "certifications": "Earn recognized certifications — AWS/Azure cloud, Google IT, Coursera specializations, or NPTEL courses relevant to your domain.",
            "workshops": "Attend technical workshops, bootcamps, and hackathon prep sessions. University and online platforms like Devfolio host regular events.",
            "coding_score": "Solve 3-5 coding problems daily on LeetCode/Codeforces. Focus on arrays, strings, trees, and dynamic programming patterns.",
            "hackathon": "Participate in at least one hackathon (MLH, Smart India Hackathon, Devfolio events). Even placing low demonstrates initiative and teamwork.",
            "leadership": "Take up a leadership role — class representative, club president, event organizer, or open-source project maintainer.",
        }
        base = recs.get(feature, "Work on improving this area to match industry expectations.")
        if is_missing:
            return f"⚠️ MISSING — {base}"
        return base
