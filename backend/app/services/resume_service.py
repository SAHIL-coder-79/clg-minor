"""
Resume Service — orchestrates parsing and applies scoring logic.
"""

import sys
from pathlib import Path

# Ensure we can import the resume_parser from ml/src
ROOT_DIR = Path(__file__).resolve().parent.parent.parent.parent
sys.path.append(str(ROOT_DIR / "ml" / "src"))

try:
    from resume_parser import ResumeParser
except ImportError:
    # Fallback for different path structures
    from ml.src.resume_parser import ResumeParser

class ResumeService:
    """Business logic for resume analysis and scoring."""

    def __init__(self):
        self.parser = ResumeParser()

    def analyze_resume(self, pdf_bytes) -> dict:
        """
        Analyze the PDF content and calculate a balanced score.
        """
        # 1. Parse PDF using the ML module
        parse_results = self.parser.parse(pdf_bytes)
        
        if "error" in parse_results:
            return parse_results

        # 2. Extract internal data
        skills = parse_results.get("identified_skills", [])
        project_count = parse_results.get("project_count", 0)
        sections = parse_results.get("sections", {})
        
        # 3. Balanced Scoring Logic (0-100)
        # Weighting: Skills (40%), Projects (30%), Experience (30%)
        
        # A. Skills Score (Max 40/100)
        # 4+ skills = full points, 1 skill = 10 pts
        skills_score = min(len(skills) * 10, 40)
        
        # B. Projects Score (Max 30/100)
        # 3+ projects = full points, 1 project = 10 pts
        projects_score = min(project_count * 10, 30)
        
        # C. Experience Score (Max 30/100)
        # If 'experience' section exists and has content = points
        exp_text = sections.get("experience", "")
        # Heuristic: 200+ characters = significant experience, 100+ = minimal
        exp_score = min(len(exp_text) / 10, 30) if exp_text else 0
        
        total_score = round(skills_score + projects_score + exp_score, 2)
        
        return {
            "skills": skills,
            "project_count": project_count,
            "resume_score": total_score,
            "sections_found": list(sections.keys()),
            "status": "success"
        }
