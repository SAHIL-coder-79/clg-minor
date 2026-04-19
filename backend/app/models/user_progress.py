from sqlalchemy import Column, Integer, Float, String, DateTime
from sqlalchemy.sql import func
from app.db.base import Base


class UserProgress(Base):
    __tablename__ = "user_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, nullable=False)
    
    # 12 Professional Features
    cgpa = Column(Float, nullable=False)
    backlogs = Column(Integer, nullable=False)
    internships = Column(Integer, nullable=False)
    projects = Column(Integer, nullable=False)
    tech_skills = Column(Integer, nullable=False)      # tech_score (1-10)
    comm_skills = Column(Integer, nullable=False)      # communication (1-10)
    apt_skills = Column(Integer, nullable=False)       # aptitude (1-10)
    certifications = Column(Integer, nullable=False)
    workshops = Column(Integer, nullable=False)
    hackathon = Column(Integer, nullable=False)        # 0 or 1
    leadership = Column(Integer, nullable=False)       # 0 or 1
    coding_score = Column(Float, nullable=False)       # 1-100
    
    # Analysis Results
    probability = Column(Float, nullable=False)
    readiness_score = Column(Float, nullable=False)
    
    date = Column(DateTime(timezone=True), server_default=func.now())
