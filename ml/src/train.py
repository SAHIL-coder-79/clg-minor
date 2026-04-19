"""
Model training script for the College Placement Predictor.
Trains Random Forest and Logistic Regression models using a balanced dataset.
Outputs feature importance and placement probabilities.
"""

import logging
import pandas as pd
import numpy as np
from pathlib import Path
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score, roc_auc_score, confusion_matrix
from preprocess import generate_synthetic_data, preprocess, FEATURES

# ─── Setup Logging ──────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger(__name__)

# ─── Configuration ────────────────────────────────────────────────
MODEL_OUTPUT_DIR = Path(__file__).resolve().parent.parent / "models"
DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "processed"
MODEL_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def train_models():
    """Train RF and LR models and save them as .pkl files."""
    
    # 1. Load or Generate Data
    csv_path = DATA_DIR / "placement_data.csv"
    if csv_path.exists():
        logger.info(f"Loading data from {csv_path}")
        df = pd.read_csv(csv_path)
    else:
        logger.info("Generating balanced synthetic data...")
        df = generate_synthetic_data(n_samples=2500)
        df.to_csv(csv_path, index=False)

    # 2. Preprocess Data
    X_train, X_test, y_train, y_test, scaler = preprocess(df)
    logger.info(f"Training on {X_train.shape[0]} samples, testing on {X_test.shape[0]} samples.")

    # 3. Train Random Forest (RF)
    logger.info("--- Training Random Forest ---")
    rf_model = RandomForestClassifier(
        n_estimators=100,  # Updated per user request
        max_depth=8,       # Prevent overfitting
        min_samples_split=5,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train, y_train)
    
    y_pred_rf = rf_model.predict(X_test)
    y_prob_rf = rf_model.predict_proba(X_test)[:, 1]
    
    logger.info(f"RF Accuracy: {accuracy_score(y_test, y_pred_rf):.4f}")
    logger.info(f"RF ROC-AUC: {roc_auc_score(y_test, y_prob_rf):.4f}")
    logger.info("\nRF Confusion Matrix:\n" + str(confusion_matrix(y_test, y_pred_rf)))
    logger.info("\n" + classification_report(y_test, y_pred_rf, target_names=["Not Placed", "Placed"]))

    # 4. Train Logistic Regression (LR)
    logger.info("--- Training Logistic Regression ---")
    lr_model = LogisticRegression(
        penalty='l2',    # Explicit L2 regularization
        C=0.5,           # Regularization strength
        max_iter=1000,
        random_state=42
    )
    lr_model.fit(X_train, y_train)
    
    y_pred_lr = lr_model.predict(X_test)
    y_prob_lr = lr_model.predict_proba(X_test)[:, 1]
    
    logger.info(f"LR Accuracy: {accuracy_score(y_test, y_pred_lr):.4f}")
    logger.info(f"LR ROC-AUC: {roc_auc_score(y_test, y_prob_lr):.4f}")
    logger.info("\nLR Confusion Matrix:\n" + str(confusion_matrix(y_test, y_pred_lr)))
    logger.info("\n" + classification_report(y_test, y_pred_lr, target_names=["Not Placed", "Placed"]))

    # 5. Extract and Log Feature Importance
    logger.info("--- Feature Importance ---")
    
    # RF Feature Importance
    rf_importance = pd.Series(rf_model.feature_importances_, index=FEATURES).sort_values(ascending=False)
    logger.info("\nRandom Forest Feature Importance (MDI):\n" + rf_importance.to_string())
    
    # LR Feature Importance (Standardized Coefficients)
    lr_importance = pd.Series(np.abs(lr_model.coef_[0]), index=FEATURES).sort_values(ascending=False)
    logger.info("\nLogistic Regression Importance (Abs Coefficients):\n" + lr_importance.to_string())

    # 6. Save Models and Scaller
    # Note: We save the scaler along with models to ensure consistent prediction input scaling
    joblib.dump(rf_model, MODEL_OUTPUT_DIR / "model_rf.pkl")
    joblib.dump(lr_model, MODEL_OUTPUT_DIR / "model_lr.pkl")
    joblib.dump(scaler, MODEL_OUTPUT_DIR / "scaler.pkl")
    
    logger.info(f"Models saved to {MODEL_OUTPUT_DIR}")


if __name__ == "__main__":
    train_models()
