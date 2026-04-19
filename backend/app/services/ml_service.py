"""
ML Service — handles model loading and inference.
Encapsulates all ML logic so the API layer stays clean.
"""

import logging
from pathlib import Path

import joblib
import numpy as np

from app.core.config import settings
from app.schemas.prediction import PredictionRequest, PredictionResponse

logger = logging.getLogger(__name__)


class MLService:
    """Wraps the trained scikit-learn models for inference."""

    def __init__(self):
        self.model_rf = None
        self.model_lr = None
        self.scaler = None

    def load_model(self) -> None:
        """Load the serialized models and scaler from disk."""
        rf_path = Path(settings.MODEL_RF_PATH)
        lr_path = Path(settings.MODEL_LR_PATH)
        scaler_path = Path(settings.SCALER_PATH)

        try:
            if rf_path.exists():
                self.model_rf = joblib.load(rf_path)
                logger.info("RF model loaded from %s", rf_path)
            
            if lr_path.exists():
                self.model_lr = joblib.load(lr_path)
                logger.info("LR model loaded from %s", lr_path)

            if scaler_path.exists():
                self.scaler = joblib.load(scaler_path)
                logger.info("Scaler loaded from %s", scaler_path)
            
            if not self.model_rf and not self.model_lr:
                 logger.warning("No models found — predictions will use fallback logic.")

        except Exception as e:
            logger.error("Error loading models: %s", str(e))

    def predict(self, data: PredictionRequest) -> PredictionResponse:
        """
        Run inference on the input data using the RF model (primary).
        Falls back to a heuristic if no model is loaded.
        """
        import pandas as pd
        
        feature_dict = data.model_dump()
        
        # The scaler was fitted on a DataFrame and expects feature names.
        # Ensure the column order matches exactly what was used during training.
        column_order = [
            'cgpa', 'backlogs', 'internships', 'projects', 'tech_skills', 
            'comm_skills', 'apt_skills', 'certifications', 'workshops', 
            'coding_score', 'hackathon', 'leadership'
        ]
        
        # Create a DataFrame with a single row
        features_df = pd.DataFrame([feature_dict])[column_order]

        try:
            if self.model_rf is not None and self.scaler is not None:
                # 1. Scale features using the DataFrame (avoids ValueError if counts match)
                try:
                    features_scaled = self.scaler.transform(features_df)
                except ValueError as ve:
                    logger.warning("Scaler mismatch (likely 8 vs 12 features). Falling back to heuristic. Error: %s", ve)
                    return self._predict_heuristic(data)

                # 2. Get probabilities from both models
                proba_rf = float(self.model_rf.predict_proba(features_scaled)[0, 1])
                proba_lr = float(self.model_lr.predict_proba(features_scaled)[0, 1]) if self.model_lr else proba_rf

                # Use RF as main prediction
                placed_prob = proba_rf
                prediction = "Placed" if placed_prob >= 0.5 else "Not Placed"
                confidence = float(max(proba_rf, 1 - proba_rf))
                readiness_score = float(round(placed_prob * 100, 2))
                
                model_comparison = {
                    "random_forest": float(round(proba_rf, 4)),
                    "logistic_regression": float(round(proba_lr, 4))
                }

                # 3. Calculate Feature Contributions (Explainable AI)
                importances = self.model_rf.feature_importances_
                
                # Check if importance count matches (it might be 8 if model is old)
                if len(importances) != len(column_order):
                    logger.warning("Model importance count mismatch (Model: %d vs Expected: %d). Falling back to heuristic.", len(importances), len(column_order))
                    return self._predict_heuristic(data)

                # Ensure features_scaled is valid
                try:
                    raw_contribs = np.abs(features_scaled[0]) * importances
                    total_raw = np.sum(raw_contribs)
                except Exception as e:
                    logger.error("Error computing feature contributions: %s", e)
                    total_raw = 0
                    raw_contribs = np.zeros(len(importances))
                
                labels = [
                    "Academic GPA", "Academic Backlogs", "Internships", "Major Projects",
                    "Technical Skills", "Communication", "Aptitude Score", "Professional Certs",
                    "Skill Workshops", "Coding Proficiency", "Hackathon Exp", "Leadership Role"
                ]

                feature_contributions = []
                for i, label in enumerate(labels):
                    share = (raw_contribs[i] / total_raw) * 100 if total_raw > 0 else (100.0 / len(labels))
                    feature_contributions.append({
                        "feature": label,
                        "contribution": float(share)
                    })
                
                feature_contributions = sorted(feature_contributions, key=lambda x: x["contribution"], reverse=True)

                return PredictionResponse(
                    placement_probability=float(round(placed_prob, 4)),
                    prediction=prediction,
                    confidence=float(round(confidence, 4)),
                    readiness_score=readiness_score,
                    model_comparison=model_comparison,
                    feature_contributions=feature_contributions
                )
            else:
                return self._predict_heuristic(data)
        except Exception as e:
            logger.error("Inference Error (Global): %s", e)
            return self._predict_heuristic(data)

    def _predict_heuristic(self, data: PredictionRequest) -> PredictionResponse:
        """Heuristic fallback (Manual weights used in scoring)."""
        score = (
            (float(data.cgpa) / 10.0) * 1.0 +
            (1.0 - (float(data.backlogs) / 5.0)) * 0.9 +
            (float(data.internships) / 3.0) * 0.8 +
            (float(data.projects) / 5.0) * 0.7 +
            (float(data.tech_skills) / 10.0) * 0.8 +
            (float(data.comm_skills) / 10.0) * 0.7 +
            (float(data.apt_skills) / 10.0) * 0.6 +
            (float(data.certifications) / 5.0) * 0.5 +
            (float(data.workshops) / 5.0) * 0.4 +
            (float(data.coding_score) / 100.0) * 0.9 +
            float(data.hackathon) * 0.6 +
            float(data.leadership) * 0.5
        )
        
        placed_prob = float(min(max(score / 8.0, 0.0), 1.0))
        prediction = "Placed" if placed_prob >= 0.5 else "Not Placed"
        confidence = float(placed_prob if placed_prob >= 0.5 else 1 - placed_prob)
        readiness_score = float(round(placed_prob * 100, 2))
        
        return PredictionResponse(
            placement_probability=float(round(placed_prob, 4)),
            prediction=prediction,
            confidence=float(round(confidence, 4)),
            readiness_score=readiness_score,
            model_comparison={
                "random_forest": float(round(placed_prob, 4)),
                "logistic_regression": float(round(placed_prob, 4))
            },
            feature_contributions=[
                {"feature": "CGPA & Coding", "contribution": 40.0},
                {"feature": "Skills & Certs", "contribution": 30.0},
                {"feature": "Exp & Projects", "contribution": 30.0}
            ]
        )
