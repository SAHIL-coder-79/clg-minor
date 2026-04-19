"""
Pydantic models for the /predict endpoint.
These schemas enforce type safety and serve as living API documentation.
"""

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """Input features for placement prediction matching the 12-feature model."""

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
                    "cgpa": 8.5,
                    "backlogs": 0,
                    "internships": 2,
                    "projects": 3,
                    "tech_skills": 8,
                    "comm_skills": 7,
                    "apt_skills": 8,
                    "certifications": 2,
                    "workshops": 1,
                    "hackathon": 1,
                    "leadership": 0,
                    "coding_score": 85.0
                }
            ]
        }
    }


class PredictionResponse(BaseModel):
    """Output of the placement prediction."""

    placement_probability: float = Field(
        ..., ge=0.0, le=1.0,
        description="Probability of being placed (0.0 - 1.0)"
    )
    prediction: str = Field(
        ..., description="Prediction label: 'Placed' or 'Not Placed'"
    )
    confidence: float = Field(
        ..., ge=0.0, le=1.0,
        description="Model confidence score"
    )
    readiness_score: float = Field(
        ..., ge=0.0, le=100.0,
        description="Student readiness score (0-100)"
    )
    model_comparison: dict = Field(
        ..., description="Comparison of RF and LR model probabilities"
    )
    feature_contributions: list = Field(
        ..., description="Detailed contribution of each feature to the prediction"
    )
