# 🎓 AI College Placement Predictor

An AI-powered system that predicts student placement outcomes based on academic performance, skills, and other factors. Built with a modern, scalable full-stack architecture.

## 🏗️ Architecture

```
college-placement-predictor/
├── frontend/          # React + Vite + Tailwind CSS
├── backend/           # FastAPI (Python)
├── ml/                # Scikit-learn model training & research
└── README.md
```

## 🚀 Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Frontend   | React, Vite, Tailwind CSS   |
| Backend    | FastAPI, Pydantic, Uvicorn  |
| ML         | Scikit-learn, Pandas, Joblib|

## 📦 Getting Started

### Prerequisites
- Node.js >= 18
- Python >= 3.10

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### ML Training
```bash
cd ml
pip install -r requirements.txt
python src/train.py
```

## 📄 License
MIT
