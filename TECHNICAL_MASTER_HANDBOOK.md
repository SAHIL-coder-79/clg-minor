# 📘 AI Placement Predictor: Technical Master Handbook

This handbook is the definitive technical guide for the **AI College Placement Predictor** project. It is designed to enable a full technical handover, allowing any teammate to understand, maintain, and extend the system without external guidance.

---

## 🗺️ 1. Internal Responsibility Map
A file-by-file guide to "who does what" in the codebase.

### 🏠 Root Directory
- `start_all.bat`: One-click automation script that launches both Backend (Uvicorn) and Frontend (Vite) concurrently using separate command windows.
- `PROJECT_MASTER_DOC.md`: High-level business and feature overview.
- `TECHNICAL_MASTER_HANDBOOK.md`: (This file) Deep-dive technical documentation for teammates.

### 🔙 Backend (`/backend`)
- `app/main.py`: Entry point. Manages the FastAPI lifecycle, registers CORS middleware, and initializes the ML model state.
- `app/api/routes.py`: The "Air Traffic Controller". Defines endpoints and delegates logic to Service layers.
- `app/services/`: **The Brain of the Backend**.
    - `ml_service.py`: Loads Scikit-Learn `.pkl` files and runs predictions. Contains "Explainable AI" logic to calculate feature contributions.
    - `resume_service.py`: Orchestrates PDF extraction and calls the `ResumeParser`.
    - `skill_gap_service.py`: Logic for comparing user data against industry benchmarks.
- `app/models/user_progress.py`: SQLAlchemy definition for the `user_progress` table.
- `app/schemas/`: Pydantic models for strict Request/Response validation and auto-swagger documentation.
- `app/db/`: Database session management and engine configuration (SQLite).

### 🤖 Machine Learning (`/ml`)
- `src/preprocess.py`: **The Foundation**. Logic for generating synthetic datasets and scaling features.
- `src/train.py`: Training script for Random Forest and Logistic Regression models.
- `models/`: Storage for serialized `.pkl` models and scalers.

### 🎨 Frontend (`/frontend`)
- `src/App.jsx`: Main router using `react-router-dom`.
- `src/pages/LandingPage.jsx`: High-performance landing page with Framer Motion animations.
- `src/components/PredictionForm.jsx`: Dynamic form handling with real-time validation.
- `src/components/ResultCard.jsx`: Complex data visualization component for displaying probabilities and feature gaps.

---

## 🧪 2. The "Placement Science" (ML Deep Dive)

### 📈 2.1 Synthetic Data Strategy (`preprocess.py`)
Because real placement data is often skewed or confidential, we developed a sophisticated data generator:
1.  **Sigmoid Scoring**: Each feature (GPA, projects, etc.) is normalized to [0,1]. A latent score is calculated.
2.  **Controlled Noise**: We inject Gaussian noise (`rng.normal(0, 0.8)`) into the score. This ensures the model learns **probabilistic patterns** rather than hard-coded rules.
3.  **Perfect Balance**: The script over/undersamples until we have a 50/50 split of "Placed" vs "Not Placed" labels, preventing model bias.

### 🌲 2.2 Model Selection & MDI
- **Random Forest**: Used as the primary model. Why? Because it provides **Mean Decrease in Impurity (MDI)**.
- **Why it matters**: MDI allows us to extract `feature_importances_`. In `ml_service.py`, we multiply these importances by the user's specific input to show them exactly *why* they got a certain score (Explainable AI).

---

## 🏗️ 3. Backend "Service Layer" Architecture

We use a **Service-Oriented Pattern** to keep the codebase clean:
- **Routes** (`api/routes.py`) only handle HTTP concerns (status codes, dependencies).
- **Services** (`services/*.py`) handle business logic and ML inference.

### 💾 Data Transition Flow:
1.  **Request**: User sends JSON.
2.  **Validation**: Pydantic (`schemas/*.py`) validates types and ranges.
3.  **Inference**: `MLService` scales the data and runs `.predict_proba()`.
4.  **Persistence**: SQLAlchemy (`models/*.py`) saves the record to SQLite for the dashboard.
5.  **Response**: JSON returned to the frontend.

---

## ⚛️ 4. Frontend Component & Data Flow

### 🎬 Animation Orchestration
We use **Framer Motion** for a premium UX. Key concept: **Staggered Children**.
- Parent containers use `staggerChildren: 0.1`.
- This ensures that stats, features, and cards appear "one by one" in a smooth sequence rather than all at once.

### 🔄 State Handling
When you click "Predict":
1.  `PredictionForm` collects data.
2.  `Axios` sends it to the backend.
3.  The response is passed to `ResultCard`.
4.  `ResultCard` uses the `feature_contributions` array from the API to build the "What impacted your score?" chart dynamically.

---

## 📜 5. Technical Decision Log ("The Why")

1.  **Why `pdfminer.six`?** Other libraries like PyPDF2 often lose formatting. PDFMiner allows us to segment text into "Skills" and "Projects" sections based on document layout.
2.  **Why `ColumnTransformer`?** We must scale numerical features (GPA 0-10) differently than binary ones (Hackathon 0-1). ColumnTransformer ensures the ML pipeline treats them correctly.
3.  **Why `SQLite`?** For a teammate running this locally, installing MySQL/PostgreSQL is a barrier. SQLite is a single file, requiring **zero setup**.

---

## 🔌 6. API Contract Reference

### `POST /api/v1/predict`
**Request Body:**
```json
{
  "cgpa": 8.5,
  "backlogs": 0,
  "internships": 1,
  "projects": 3,
  "tech_skills": 8,
  "comm_skills": 7,
  "apt_skills": 7,
  "certifications": 2,
  "workshops": 1,
  "hackathon": 1,
  "leadership": 0,
  "coding_score": 85
}
```

**Response Body:**
```json
{
  "placement_probability": 0.8942,
  "prediction": "Placed",
  "confidence": 0.8942,
  "readiness_score": 89.42,
  "feature_contributions": [
    {"feature": "Technical Skills", "contribution": 15.2},
    {"feature": "CGPA", "contribution": 14.8}
  ]
}
```

---

## ❓ 7. Teammate FAQ & Handover Guide

**Q: How do I add a new metric (e.g., "Volunteering") to the model?**
1.  Add the column to `ml/src/preprocess.py` in `generate_synthetic_data`.
2.  Update the `FEATURES` list in `preprocess.py`.
3.  Re-run `train.py` to update the `.pkl` files.
4.  Update the Pydantic schema in `backend/app/schemas/prediction.py`.

**Q: How do I update the "Skills List" for the Resume Parser?**
- Open `ml/src/resume_parser.py` and modify the `TECH_SKILLS_DB` list. The parser uses regex boundaries, so just adding the name (e.g., "Mojo") is enough.

**Q: The backend isn't starting?**
- Ensure you've run `pip install -r requirements.txt` in the `/backend` folder. SQLite works out of the box, so no DB setup is needed.

---
*Created for the Team by Antigravity AI*
