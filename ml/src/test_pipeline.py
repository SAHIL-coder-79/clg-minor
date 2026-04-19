"""
Verification script for the ML pipeline.
Tests model loading, inference logic, and feature contributions.
"""

import os
import sys
import joblib
import numpy as np
import pandas as pd
from pathlib import Path

# Add the project root to sys.path to allow imports if needed
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.append(str(ROOT_DIR))

# Constants from preprocess
FEATURES = [
    "cgpa", "backlogs", "internships", "projects",
    "tech_skills", "comm_skills", "apt_skills",
    "certifications", "workshops", "coding_score",
    "hackathon", "leadership"
]

MODEL_DIR = ROOT_DIR / "ml" / "models"

def verify_pipeline():
    print("--- 🚀 ML Pipeline Verification ---")

    # 1. Check if model files exist
    required_files = ["model_rf.pkl", "model_lr.pkl", "scaler.pkl"]
    for f in required_files:
        path = MODEL_DIR / f
        if path.exists():
            print(f"✅ Found {f} ({path.stat().st_size / 1024:.1f} KB)")
        else:
            print(f"❌ Missing {f} at {path}")
            return

    # 2. Load models
    print("\n--- 📦 Loading Models ---")
    try:
        rf_model = joblib.load(MODEL_DIR / "model_rf.pkl")
        lr_model = joblib.load(MODEL_DIR / "model_lr.pkl")
        scaler = joblib.load(MODEL_DIR / "scaler.pkl")
        print("✅ All models and scaler loaded successfully.")
    except Exception as e:
        print(f"❌ Error loading models: {e}")
        return

    # 3. Sample Input (High-performing student)
    print("\n--- 🧪 Testing Inference ---")
    sample_input = {
        "cgpa": 9.2,
        "backlogs": 0,
        "internships": 2,
        "projects": 4,
        "tech_skills": 9,
        "comm_skills": 8,
        "apt_skills": 9,
        "certifications": 3,
        "workshops": 2,
        "coding_score": 95.0,
        "hackathon": 1,
        "leadership": 1
    }
    
    # Prepare DataFrame in correct order
    X_df = pd.DataFrame([sample_input])[FEATURES]
    
    # 4. Apply Scaling
    try:
        X_scaled = scaler.transform(X_df)
        print("✅ Scaling applied successfully.")
    except Exception as e:
        print(f"❌ Error applying scaling: {e}")
        return

    # 5. Predict
    # Random Forest Probability
    prob_rf = rf_model.predict_proba(X_scaled)[0, 1]
    # Logistic Regression Probability
    prob_lr = lr_model.predict_proba(X_scaled)[0, 1]

    print(f"\nResults for Sample Student (CGPA: {sample_input['cgpa']}, Coding: {sample_input['coding_score']}):")
    print(f"  🔹 Random Forest Placement Prob: {prob_rf:.4f}")
    print(f"  🔹 Logistic Regression Prob:    {prob_lr:.4f}")

    # 6. Verify Probability Range and New Fields
    if 0 <= prob_rf <= 1 and 0 <= prob_lr <= 1:
        print("✅ Probabilities are within valid [0, 1] range.")
    else:
        print("❌ Invalid probability detected!")

    # Readiness Score and Comparison Logic
    readiness_score = prob_rf * 100
    model_comparison = {
        "random_forest": prob_rf,
        "logistic_regression": prob_lr
    }
    print(f"✅ Readiness Score Calculated: {readiness_score:.2f}")
    print(f"✅ Model Comparison Data: {model_comparison}")

    # 7. Feature Contribution (Approximate for this prediction)
    print("\n--- 📊 Feature Contribution Analysis (RF) ---")
    # Contribution proxy = Normalized Scale * Feature Importance
    importances = rf_model.feature_importances_
    
    # We use the absolute scaled value as a measure of "how much" this feature stood out
    # multiplied by how important the model thinks it is.
    contributions = X_scaled[0] * importances
    
    # Sort by contribution
    contrib_df = pd.DataFrame({
        "Feature": FEATURES,
        "Importance": importances,
        "Scaled_Value": X_scaled[0],
        "Contribution_Score": contributions
    }).sort_values(by="Contribution_Score", ascending=False)

    print(contrib_df.to_string(index=False))
    
    top_feature = contrib_df.iloc[0]["Feature"]
    print(f"\n💡 Analysis: The most dominant factor for this prediction was '{top_feature}'.")
    
    # Check for dominance (requested by user earlier)
    max_contrib_pct = (contrib_df["Contribution_Score"].abs().max() / contrib_df["Contribution_Score"].abs().sum()) * 100
    if max_contrib_pct < 50:
        print(f"✅ Individual feature dominance is low ({max_contrib_pct:.1f}% contribution).")
    else:
        print(f"⚠️ Warning: Single feature '{top_feature}' has high relative contribution ({max_contrib_pct:.1f}%).")

    print("\n--- ✅ Verification Complete ---")

if __name__ == "__main__":
    verify_pipeline()
