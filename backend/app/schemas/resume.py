"""
Pydantic models for the /resume-analyze endpoint.
These schemas define the structured output of the resume analysis.
"""

from typing import List, Optional
from pydantic import BaseModel, Field

class ResumeAnalysisResponse(BaseModel):
    """Structured response for resume analysis results."""

    skills: List[str] = Field(
        ..., description="List of technical skills identified in the resume."
    )
    project_count: int = Field(
        ..., ge=0, description="Estimated number of relevant projects found."
    )
    resume_score: float = Field(
        ..., ge=0.0, le=100.0,
        description="Overall readiness score (0-100) based on balanced logic."
    )
    sections_found: List[str] = Field(
        ..., description="List of recognized sections (Skills, Experience, etc.)."
    )
    status: str = Field(
        "success", description="Status of the analysis."
    )

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "skills": ["Python", "React", "AWS", "SQL"],
                    "project_count": 3,
                    "resume_score": 82.5,
                    "sections_found": ["Skills", "Projects", "Education"],
                    "status": "success"
                }
            ]
        }
    }
