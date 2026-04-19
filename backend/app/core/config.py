"""
Application configuration using Pydantic Settings.
Values are loaded from environment variables or .env file.
"""

from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "College Placement Predictor"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",
    ]

    # ML Model
    MODEL_RF_PATH: str = "../ml/models/model_rf.pkl"
    MODEL_LR_PATH: str = "../ml/models/model_lr.pkl"
    SCALER_PATH: str = "../ml/models/scaler.pkl"
    
    # Database
    DATABASE_URL: str = "sqlite:///./sql_app.db"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
