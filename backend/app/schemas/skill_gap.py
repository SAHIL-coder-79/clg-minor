"""
Pydantic schemas for the /skill-gap-analysis endpoint.
Enforces type safety and serves as self-documenting API contracts.
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Optional


# ── Request ──────────────────────────────────────────────────

class SkillGapRequest(BaseModel):
    """Input features — identical to PredictionRequest for consistency."""

    cgpa: float = Field(..., ge=0.0, le=10.0, description="Cumulative GPA (0-10 scale)")
    backlogs: int = Field(..., ge=0, le=20, description="Number of active backlogs")
    internships: int = Field(..., ge=0, le=10, description="Number of internships completed")
    projects: int = Field(..., ge=0, le=10, description="Number of relevant projects")
    tech_skills: int = Field(..., ge=1, le=10, description="Technical skills rating")
    comm_skills: int = Field(..., ge=1, le=10, description="Communication skills rating")
    apt_skills: int = Field(..., ge=1, le=10, description="Aptitude skills rating")
    certifications: int = Field(..., ge=0, le=10, description="Number of certifications")
    workshops: int = Field(..., ge=0, le=10, description="Number of workshops attended")
    hackathon: int = Field(..., ge=0, le=1, description="Hackathon participation (0 or 1)")
    leadership: int = Field(..., ge=0, le=1, description="Leadership role (0 or 1)")
    coding_score: float = Field(..., ge=0.0, le=100.0, description="Coding platform score")

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "cgpa": 6.5,
                    "backlogs": 2,
                    "internships": 0,
                    "projects": 1,
                    "tech_skills": 5,
                    "comm_skills": 4,
                    "apt_skills": 5,
                    "certifications": 0,
                    "workshops": 0,
                    "hackathon": 0,
                    "leadership": 0,
                    "coding_score": 35.0
                }
            ]
        }
    }


# ── Response sub-models ──────────────────────────────────────

class MissingSkill(BaseModel):
    """A binary feature the student has not achieved yet."""
    skill: str = Field(..., description="Human-readable skill name")
    feature: str = Field(..., description="Feature key")
    impact: float = Field(..., description="Weight impact percentage")
    recommendation: str = Field(..., description="Actionable advice")


class WeakArea(BaseModel):
    """A continuous feature where the student falls short of the ideal."""
    area: str = Field(..., description="Human-readable area name")
    feature: str = Field(..., description="Feature key")
    category: str = Field(..., description="Category (academics, skills, etc.)")
    current: float = Field(..., description="Student's current value")
    ideal: float = Field(..., description="Ideal benchmark value")
    gap_percent: float = Field(..., description="Gap as a percentage (0-100)")
    severity: str = Field(..., description="critical | high | moderate | low")
    recommendation: str = Field(..., description="Actionable advice")


class ImprovementPriority(BaseModel):
    """A prioritised improvement action ranked by impact-adjusted gap."""
    rank: int = Field(..., description="Priority rank (1 = highest)")
    area: str
    feature: str
    category: str
    severity: str
    gap_percent: float
    impact_score: float = Field(..., description="Weighted importance of fixing this gap")
    current: float
    target: float
    recommendation: str


class CategoryScore(BaseModel):
    """Aggregated score for a feature category."""
    score: float = Field(..., ge=0, le=100, description="Category readiness (0-100)")
    features: List[str] = Field(..., description="Features in this category")
    status: str = Field(..., description="strong | average | needs_work")


class FeatureDetail(BaseModel):
    """Full per-feature breakdown for advanced UIs / tooltips."""
    feature: str
    label: str
    category: str
    user_value: float
    ideal_value: float
    max_value: float
    normalized_score: float
    gap_ratio: float
    severity: str
    weight: float
    weighted_gap: float
    is_binary: bool
    is_inverse: bool


# ── Recommendations ──────────────────────────────────────────

class SkillSuggestion(BaseModel):
    """Specific technical or soft skill to learn/improve."""
    skill: str
    category: str
    difficulty: str  # Beginner | Intermediate | Advanced
    priority: str    # Critical | High | Moderate
    reason: str
    impact_score: float


class ProjectSuggestion(BaseModel):
    """Tailored project idea based on skill gaps."""
    title: str
    description: str
    tech_stack: List[str]
    complexity: str # Beginner | Intermediate | Advanced
    impact_score: float


class InternshipSuggestion(BaseModel):
    """Targeted internship role and platform suggestions."""
    role: str
    why: str
    platforms: List[str]
    prep_tips: List[str]
    match_score: float


class RecommendationResult(BaseModel):
    """Complete recommendation engine output."""
    skills: List[SkillSuggestion]
    projects: List[ProjectSuggestion]
    internships: List[InternshipSuggestion]
    career_advice: str


class RiskAssessment(BaseModel):
    """Categorized placement risk based on overall readiness and synergies."""
    risk_level: str  # High Risk | Moderate | Low Risk
    reason: str
    color_code: str  # e.g., #ef4444 (rose-500) for High
    risk_factors: List[str]


# ── Main Response ────────────────────────────────────────────

class SkillGapResponse(BaseModel):
    """Complete, unified AI analysis result."""

    # Core Prediction Results (from MLService)
    prediction: str = Field(..., description="Placement label: 'Placed' or 'Not Placed'")
    placement_probability: float = Field(..., ge=0.0, le=1.0, description="Probability (0.0 - 1.0)")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Model confidence score")
    readiness_score: float = Field(..., ge=0.0, le=100.0, description="Overall readiness (0-100)")
    
    # Explainable AI & Comparison
    model_comparison: dict = Field(..., description="RF and LR probabilities")
    feature_contributions: list = Field(..., description="Individual feature impacts")

    # Gap Analysis & Risk Assessment (from SkillGapService)
    overall_readiness: float = Field(..., ge=0.0, le=100.0, description="Gap-based readiness (0-100)")
    risk_assessment: RiskAssessment = Field(..., description="Placement risk assessment")
    missing_skills: List[MissingSkill] = Field(..., description="Binary gaps")
    weak_areas: List[WeakArea] = Field(..., description="Continuous gaps")
    improvement_priorities: List[ImprovementPriority] = Field(..., description="Prioritised list")
    category_scores: Dict[str, CategoryScore] = Field(..., description="Category performance")
    feature_details: List[FeatureDetail] = Field(..., description="Detailed per-feature gaps")
    recommendations: RecommendationResult = Field(..., description="Personalized suggestions")
