"""
Resume Parser Module — extracts text and identifies key sections from PDF resumes.
Uses pdfminer.six for high-fidelity extraction and regex for section identification.
"""

import re
import io
import json
from pdfminer.high_level import extract_text

# Common technical skills to identify
TECH_SKILLS_DB = [
    "Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Node.js", 
    "FastAPI", "Flask", "Django", "SQL", "MongoDB", "AWS", "Docker", "Kubernetes",
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Tableau"
]

class ResumeParser:
    """Parses PDF resumes into structured sections."""

    def __init__(self):
        # Compiled regex patterns for common section headers
        self.section_patterns = {
            "skills": re.compile(r"(SKILLS|TECHNICAL SKILLS|CORE COMPETENCIES|EXPERTISE|STRENGTHS)", re.IGNORECASE),
            "experience": re.compile(r"(EXPERIENCE|WORK EXPERIENCE|PROFESSIONAL EXPERIENCE|EMPLOYMENT HISTORY)", re.IGNORECASE),
            "projects": re.compile(r"(PROJECTS|ACADEMIC PROJECTS|KEY PROJECTS|PERSONAL PROJECTS)", re.IGNORECASE),
            "education": re.compile(r"(EDUCATION|ACADEMIC BACKGROUND|QUALIFICATIONS)", re.IGNORECASE)
        }

    def parse(self, pdf_file_path_or_bytes):
        """
        Extract text and segment it into sections.
        Returns a dictionary with identified sections.
        """
        try:
            # Handle both file path and bytes (for FastAPI UploadFile)
            if isinstance(pdf_file_path_or_bytes, bytes):
                text = extract_text(io.BytesIO(pdf_file_path_or_bytes))
            else:
                text = extract_text(pdf_file_path_or_bytes)
            
            if not text:
                return {"error": "Could not extract text from PDF."}

            sections = self._split_into_sections(text)
            extracted_skills = self._extract_skills(sections.get("skills", ""))
            
            return {
                "raw_text": text,
                "sections": sections,
                "identified_skills": extracted_skills,
                "project_count": self._count_projects(sections.get("projects", ""))
            }

        except Exception as e:
            return {"error": f"Parsing failed: {str(e)}"}

    def _split_into_sections(self, text):
        """Identify section start positions and split text into blobs."""
        lines = text.split('\n')
        current_section = "general"
        sections = {current_section: ""}

        for line in lines:
            line_stripped = line.strip()
            if not line_stripped:
                continue
            
            # Check if this line is a section header
            found_header = False
            for section_name, pattern in self.section_patterns.items():
                if pattern.match(line_stripped):
                    current_section = section_name
                    if current_section not in sections:
                        sections[current_section] = ""
                    found_header = True
                    break
            
            if not found_header:
                sections[current_section] += line_stripped + " "

        return {k: v.strip() for k, v in sections.items()}

    def _extract_skills(self, skills_text):
        """Match identified technical keywords in the skills section or general text."""
        skills_found = []
        for skill in TECH_SKILLS_DB:
            # Word boundary check to avoid partial matches (e.g., 'Java' in 'JavaScript')
            if re.search(rf"\b{re.escape(skill)}\b", skills_text, re.IGNORECASE):
                skills_found.append(skill)
        return skills_found

    def _count_projects(self, projects_text):
        """Estimate project count based on common project markers (bullet points, etc.)."""
        if not projects_text:
            return 0
        # Common project title indicators: bold lines, bullet points, or numerical items
        # Heuristic: count bullet points or significant spacing
        markers = [r"•", r"\*", r"-", r"\[\d+\]"]
        combined_pattern = "|".join(markers)
        matches = re.finditer(combined_pattern, projects_text)
        count = sum(1 for _ in matches)
        
        # Fallback: if no clear markers, estimate by block count (minimum 1 if text exists)
        return max(1, min(count, 10)) if projects_text else 0

if __name__ == "__main__":
    # Internal test logic
    parser = ResumeParser()
    sample_text = """
    TECHNICAL SKILLS
    Python, React, AWS, Docker.
    PROJECTS
    • AI Placement Predictor: Built using FastAPI and Scikit-learn.
    • Cloud Dashboard: Deployed via AWS Lambda.
    """
    print(json.dumps(parser.parse(None), indent=2)) # Raw text split test (would fail on PDF)
