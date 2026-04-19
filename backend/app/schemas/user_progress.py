from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import List, Optional


class UserProgressBase(BaseModel):
    user_id: str
    cgpa: float
    backlogs: int
    internships: int
    projects: int
    tech_skills: int
    comm_skills: int
    apt_skills: int
    certifications: int
    workshops: int
    hackathon: int
    leadership: int
    coding_score: float
    probability: float
    readiness_score: float

class UserProgressCreate(UserProgressBase):
    pass

class UserProgressRead(UserProgressBase):
    id: int
    date: datetime

    model_config = ConfigDict(from_attributes=True)


class GrowthTrend(BaseModel):
    labels: List[str]
    scores: List[float]


class DashboardResponse(BaseModel):
    all_predictions: List[UserProgressRead]
    average_score: float
    latest_score: float
    growth_trend: GrowthTrend
