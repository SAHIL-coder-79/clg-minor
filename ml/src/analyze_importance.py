import joblib
import pandas as pd
import numpy as np
from pathlib import Path
from preprocess import FEATURES

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

def analyze():
    rf = joblib.load(MODEL_DIR / "model_rf.pkl")
    lr = joblib.load(MODEL_DIR / "model_lr.pkl")
    
    rf_imp = rf.feature_importances_
    rf_norm = (rf_imp / np.sum(rf_imp)) * 100
    
    lr_imp = np.abs(lr.coef_[0])
    lr_norm = (lr_imp / np.sum(lr_imp)) * 100
    
    for f, r, l in zip(FEATURES, rf_norm, lr_norm):
        print(f"{f}: RF={r:.2f}%, LR={l:.2f}%")

if __name__ == "__main__":
    analyze()
