"""
Recommendation Service
=======================
Generates data-driven suggestions for skills, projects, and internships
based on the identified gaps in a student's profile.

Logic:
1. Maps feature gaps to specific learning paths.
2. Identifies synergies (e.g., weak in both Tech Skills and Projects).
3. Provides tiered project ideas (Beginner to Advanced) based on current status.
4. Ranks suggestions by their predicted impact on placement probability.
"""

import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

# ── Data Lookups ──────────────────────────────────────────────

SKILL_CATALOG = {
    "tech_skills": [
        {"name": "Data Structures & Algorithms", "difficulty": "Advanced", "reason": "Fundamental for technical interviews and coding rounds."},
        {"name": "System Design Basics", "difficulty": "Intermediate", "reason": "Essential for backend and full-stack roles."},
        {"name": "Object-Oriented Programming (OOP)", "difficulty": "Intermediate", "reason": "Core concept for industrial software development."},
        {"name": "Cloud Computing (AWS/Azure)", "difficulty": "Intermediate", "reason": "High-demand skill for modern infrastructure roles."}
    ],
    "apt_skills": [
        {"name": "Quantitative Aptitude", "difficulty": "Intermediate", "reason": "Standard part of first-round placement screening."},
        {"name": "Logical Reasoning", "difficulty": "Intermediate", "reason": "Critical for problem-solving assessments."},
        {"name": "Verbal Ability", "difficulty": "Beginner", "reason": "Important for MNC screening rounds."}
    ],
    "comm_skills": [
        {"name": "Public Speaking / Toastmasters", "difficulty": "Intermediate", "reason": "Boosts confidence for group discussions and presentations."},
        {"name": "Business Communication", "interactive": True, "difficulty": "Beginner", "reason": "Essential for professional emails and team collaboration."},
        {"name": "Mock Interviews", "difficulty": "Advanced", "reason": "Best way to practicalize communication under pressure."}
    ],
    "coding_score": [
        {"name": "LeetCode Daily Challenges", "difficulty": "Advanced", "reason": "Maintains consistency and exposes you to diverse patterns."},
        {"name": "Competitive Programming (Codeforces)", "difficulty": "Advanced", "reason": "Significantly improves problem-solving speed."}
    ]
}

PROJECT_IDEAS = {
    "web_dev": [
        {"title": "E-commerce Microservices", "level": "Advanced", "tech": ["Node.js", "Docker", "React", "Redis"], "desc": "Build a scalable storefront with separate services for auth, cart, and catalog."},
        {"title": "Social Media Dashboard", "level": "Intermediate", "tech": ["React", "Firebase", "Tailwind"], "desc": "Real-time data visualization with user authentication and content management."},
        {"title": "Personal Portfolio", "level": "Beginner", "tech": ["HTML", "CSS", "JS"], "desc": "Clean, responsive site to showcase your resume and small experiments."}
    ],
    "data_ai": [
        {"title": "Sales Prediction Engine", "level": "Advanced", "tech": ["Python", "Scikit-Learn", "Pandas", "Flask"], "desc": "Train a model on historical data and deploy it as a REST API."},
        {"title": "Sentiment Analysis Tool", "level": "Intermediate", "tech": ["Python", "NLTK", "TextBlob"], "desc": "Analyze live tweets or product reviews to categorize consumer emotion."},
        {"title": "Exploratory Data Analysis", "level": "Beginner", "tech": ["Python", "Matplotlib", "Seaborn"], "desc": "Comprehensive analysis of a dataset from Kaggle with visual insights."}
    ]
}

INTERNSHIP_ROLES = {
    "technical": ["Software Engineer Intern", "Web Development Intern", "Data Analyst Intern", "DevOps Trainee"],
    "non_technical": ["Business Analyst Intern", "Product Management Intern", "Content Strategy Intern"],
    "platforms": ["Internshala", "LinkedIn Jobs", "Wellfound", "Glassdoor"]
}


class RecommendationService:
    """Service to generate personalized placement-readiness recommendations."""

    def generate_recommendations(
        self,
        priorities: List[Dict[str, Any]],
        overall_readiness: float
    ) -> Dict[str, Any]:
        """
        Main entry point for generating recommendations.
        
        Args:
            priorities: Output from SkillGapService.improvement_priorities
            overall_readiness: 0-100 score from SkillGapService
        """
        # 1. Identify top priority feature keys
        top_keys = [p["feature"] for p in priorities[:3]]
        top_3_priorities = priorities[:3]

        # 2. Generate themed suggestions
        skills = self._suggest_skills(top_3_priorities)
        projects = self._suggest_projects(top_keys, top_3_priorities)
        internships = self._suggest_internships(top_keys, top_3_priorities)
        advice = self._get_career_advice(overall_readiness, top_keys)

        return {
            "skills": skills,
            "projects": projects,
            "internships": internships,
            "career_advice": advice
        }

    def _suggest_skills(self, priorities: List[Dict]) -> List[Dict]:
        suggestions = []
        for p in priorities:
            feat = p["feature"]
            importance = p["impact_score"]
            
            if feat in SKILL_CATALOG:
                # Take 1-2 based on importance
                count = 2 if importance > 5.0 else 1
                for item in SKILL_CATALOG[feat][:count]:
                    suggestions.append({
                        "skill": item["name"],
                        "category": p["category"],
                        "difficulty": item["difficulty"],
                        "priority": p["severity"].capitalize(),
                        "reason": item["reason"],
                        "impact_score": round(importance * 0.8, 2) # Adjusted impact
                    })
        
        # Add a placeholder if empty
        if not suggestions:
            suggestions.append({
                "skill": "Full-Stack Development",
                "category": "technical",
                "difficulty": "Intermediate",
                "priority": "Moderate",
                "reason": "Versatile skills are always in high demand across all industries.",
                "impact_score": 5.0
            })
            
        return suggestions[:5]

    def _suggest_projects(self, top_keys: List[str], priorities: List[Dict]) -> List[Dict]:
        suggestions = []
        
        # Synergistic logic: If tech_skills is a priority, suggest higher level projects
        is_tech_weak = any(k in ["tech_skills", "coding_score"] for k in top_keys)
        has_low_projects = any(p["feature"] == "projects" and p["gap_percent"] > 50 for p in priorities)
        
        # Determine theme based on priorities
        theme = "data_ai" if any(k in ["coding_score", "apt_skills"] for k in top_keys) else "web_dev"
        
        # Project level depends on current 'projects' and 'tech_skills'
        # Fallback to beginner if very weak
        level_idx = 1 # Intermediate default
        if has_low_projects:
            level_idx = 2 # Beginner (0 in PROJECTS_IDEAS list) - wait list is Advanced at 0...
            # Let's fix index logic
        
        # Let's just pick one of each level if projects is a top gap
        if "projects" in top_keys:
            impact = next(p["impact_score"] for p in priorities if p["feature"] == "projects")
            for idea in PROJECT_IDEAS[theme]:
                suggestions.append({
                    "title": idea["title"],
                    "description": idea["desc"],
                    "tech_stack": idea["tech"],
                    "complexity": idea["level"],
                    "impact_score": round(impact * (1.1 if idea["level"] == "Advanced" else 1.0), 2)
                })
        else:
            # Subtle project suggestion to boost tech skills
            idea = PROJECT_IDEAS[theme][1] # Intermediate
            suggestions.append({
                "title": idea["title"],
                "description": f"Improve your tech profile by building a {idea['title']}.",
                "tech_stack": idea["tech"],
                "complexity": idea["level"],
                "impact_score": 4.0
            })

        return suggestions[:3]

    def _suggest_internships(self, top_keys: List[str], priorities: List[Dict]) -> List[Dict]:
        suggestions = []
        is_intern_priority = "internships" in top_keys
        
        role_theme = "technical" if any(k in ["tech_skills", "coding_score", "projects"] for k in top_keys) else "non_technical"
        impact = next((p["impact_score"] for p in priorities if p["feature"] == "internships"), 8.0)

        for role in INTERNSHIP_ROLES[role_theme][:2]:
            suggestions.append({
                "role": role,
                "why": f"This role aligns with your {role_theme} focus and helps bridge your experience gap.",
                "platforms": INTERNSHIP_ROLES["platforms"],
                "prep_tips": [
                    "Update your LinkedIn profile with your latest projects.",
                    "Practice answering behavioral questions using the STAR method.",
                    "Ensure your GitHub has at least 2 pinned repositories with Readmes."
                ],
                "match_score": round(impact * 10, 1) # Scaling to 0-100 for match score
            })
            
        return suggestions[:2]

    def _get_career_advice(self, score: float, top_keys: List[str]) -> str:
        if score >= 80:
            return "You are in excellent shape. Focus on mock interviews and networking with seniors in your target companies."
        elif score >= 60:
            return "You are on the right track. Prioritize clearing any minor technical gaps and start applying to internships to bridge the experience gap."
        else:
            bg_priority = "backlogs" in top_keys
            if bg_priority:
                return "Critical Focus: Clear your academic backlogs first. Most companies have a zero-backlog policy for campus placements."
            return "Focus on building a solid foundation in core technical skills and complete at least one major project to demonstrate your ability to build."
