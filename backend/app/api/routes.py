import logging

from fastapi import APIRouter, Depends, Request, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.schemas.resume import ResumeAnalysisResponse
from app.schemas.skill_gap import SkillGapRequest, SkillGapResponse
from app.schemas.user_progress import UserProgressCreate, UserProgressRead, DashboardResponse
from app.models.user_progress import UserProgress
from app.services.ml_service import MLService
from app.services.resume_service import ResumeService
from app.services.skill_gap_service import SkillGapService
from app.db.session import get_db

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Predictions", "Resume", "Analysis"])


def get_ml_service(request: Request) -> MLService:
    """Dependency to retrieve the ML service from app state."""
    return request.app.state.ml_service


@router.post("/predict", response_model=PredictionResponse)
async def predict_placement(
    data: PredictionRequest,
    ml_service: MLService = Depends(get_ml_service),
):
    """
    Predict placement outcome for a student.
    Uses the 12-feature model and provides XAI insights.
    """
    result = ml_service.predict(data)
    return result


@router.post("/resume-analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(
    file: UploadFile = File(...),
):
    """
    Upload a PDF resume and extract skills, project count, and a readiness score.
    Uses a balanced scoring algorithm (Skills, Projects, Experience).
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    contents = await file.read()
    service = ResumeService()
    result = service.analyze_resume(contents)
    
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
        
    return result


@router.post("/save-progress", response_model=UserProgressRead)
async def save_user_progress(
    progress_data: UserProgressCreate,
    db: Session = Depends(get_db),
):
    """
    Save the student's prediction results and progress to the database.
    Links the data with a user_id for tracking over time.
    """
    db_progress = UserProgress(**progress_data.model_dump())
    db.add(db_progress)
    db.commit()
    db.refresh(db_progress)
    return db_progress


@router.get("/dashboard/{user_id}", response_model=DashboardResponse)
async def get_dashboard_data(
    user_id: str,
    db: Session = Depends(get_db),
):
    """
    Retrieve dashboard metrics for a specific user.
    Calculates average score, latest score, and growth trends.
    """
    import math
    from datetime import datetime

    def safe_float(val, default=0.0):
        """Safely convert a value to float, handling None and NaN."""
        if val is None:
            return default
        try:
            f = float(val)
            return default if math.isnan(f) or math.isinf(f) else f
        except (TypeError, ValueError):
            return default

    def safe_int(val, default=0):
        if val is None:
            return default
        try:
            return int(val)
        except (TypeError, ValueError):
            return default

    try:
        records = (
            db.query(UserProgress)
            .filter(UserProgress.user_id == user_id)
            .order_by(UserProgress.date.asc())
            .all()
        )
        logger.debug("Found %d records for user %s", len(records), user_id)

        if not records:
            return DashboardResponse(
                all_predictions=[],
                average_score=0.0,
                latest_score=0.0,
                growth_trend={"labels": [], "scores": []}
            )

        # Aggregations (NaN-safe)
        valid_scores = [safe_float(r.readiness_score) for r in records if safe_float(r.readiness_score) > 0]

        avg_score = (sum(valid_scores) / len(valid_scores)) if valid_scores else 0.0
        latest_score = valid_scores[-1] if valid_scores else 0.0

        # Growth trend for charts
        growth_trend_labels = []
        growth_trend_scores = []

        for r in records:
            try:
                label = r.date.strftime("%d/%m") if r.date else "N/A"
            except Exception:
                label = "N/A"
            growth_trend_labels.append(label)
            growth_trend_scores.append(safe_float(r.readiness_score))

        growth_trend = {
            "labels": growth_trend_labels,
            "scores": growth_trend_scores
        }

        # Robust validation of each prediction record
        all_preds = []
        for r in records:
            try:
                rd = {
                    "id": r.id,
                    "user_id": r.user_id,
                    "cgpa": safe_float(r.cgpa),
                    "backlogs": safe_int(r.backlogs),
                    "internships": safe_int(r.internships),
                    "projects": safe_int(r.projects),
                    "tech_skills": safe_int(r.tech_skills),
                    "comm_skills": safe_int(r.comm_skills),
                    "apt_skills": safe_int(r.apt_skills),
                    "certifications": safe_int(r.certifications),
                    "workshops": safe_int(r.workshops),
                    "hackathon": safe_int(r.hackathon),
                    "leadership": safe_int(r.leadership),
                    "coding_score": safe_float(r.coding_score),
                    "probability": safe_float(r.probability),
                    "readiness_score": safe_float(r.readiness_score),
                    "date": r.date if isinstance(r.date, datetime) else datetime.now()
                }
                all_preds.append(UserProgressRead.model_validate(rd))
            except Exception as rec_err:
                logger.warning("Skipping malformed record %s: %s", r.id, rec_err)
                continue

        return DashboardResponse(
            all_predictions=all_preds,
            average_score=float(round(avg_score, 2)),
            latest_score=float(round(latest_score, 2)),
            growth_trend=growth_trend
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Dashboard response error: %s", e, exc_info=True)
        # Return empty data instead of crashing
        return DashboardResponse(
            all_predictions=[],
            average_score=0.0,
            latest_score=0.0,
            growth_trend={"labels": [], "scores": []}
        )


@router.post("/skill-gap-analysis", response_model=SkillGapResponse)
async def analyze_skill_gap(
    data: SkillGapRequest,
    db: Session = Depends(get_db),
    ml_service: MLService = Depends(get_ml_service),
):
    """
    Analyse the gap between a student's profile and the ideal placement-ready
    candidate, and automatically save the results for tracking.
    """
    service = SkillGapService()
    result = service.analyze(data.model_dump(), ml_service)
    
    # --- AUTOMATED TRACKING: Save to Database ---
    try:
        # Use a guest identifier for now since we have no auth yet
        guest_user = "guest_user_alpha"
        
        db_progress = UserProgress(
            user_id=guest_user,
            cgpa=float(data.cgpa),
            backlogs=int(data.backlogs),
            internships=int(data.internships),
            projects=int(data.projects),
            tech_skills=int(data.tech_skills),
            comm_skills=int(data.comm_skills),
            apt_skills=int(data.apt_skills),
            certifications=int(data.certifications),
            workshops=int(data.workshops),
            hackathon=int(data.hackathon),
            leadership=int(data.leadership),
            coding_score=float(data.coding_score),
            probability=float(result["placement_probability"]),
            readiness_score=float(result["readiness_score"])
        )
        db.add(db_progress)
        db.commit()
    except Exception as e:
        # Log error but don't fail the analysis request if DB saving fails
        logger.error("Error saving user progress: %s", e, exc_info=True)
        db.rollback()
        
    return result
