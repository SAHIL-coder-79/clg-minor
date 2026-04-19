"""
Main FastAPI application entry point.
Configures CORS, registers routers, and defines the application lifecycle.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.core.config import settings
from app.services.ml_service import MLService
from app.db.base import Base
from app.db.session import engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables and load ML model on startup, cleanup on shutdown."""
    # Initialize state with a default service to avoid AttributeError in routes
    ml_service = MLService()
    app.state.ml_service = ml_service

    try:
        # Create tables (for production, use Alembic)
        Base.metadata.create_all(bind=engine)
        
        # Load the model — fallback logic is inside ml_service.load_model()
        ml_service.load_model()
    except Exception as e:
        import logging
        logging.getLogger("uvicorn").error(f"Critical error during lifespan startup: {e}")
    
    yield
    # Cleanup (if needed)
    # Cleanup (if needed)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered College Placement Prediction API",
    lifespan=lifespan,
)

# CORS — allow the Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(api_router, prefix="/api/v1")

@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "version": settings.APP_VERSION}
