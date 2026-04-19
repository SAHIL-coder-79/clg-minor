"""
Data preprocessing utilities for the College Placement Predictor.
Generates realistic synthetic data using probabilistic (sigmoid) scoring
with controlled noise so the model learns patterns, not hard-coded rules.
"""

import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

# ─── Constants ──────────────────────────────────────────────────────
NUMERICAL_FEATURES = [
    "cgpa", "backlogs", "internships", "projects",
    "tech_skills", "comm_skills", "apt_skills",
    "certifications", "workshops", "coding_score",
]

BINARY_FEATURES = [
    "hackathon", "leadership",
]

FEATURES = NUMERICAL_FEATURES + BINARY_FEATURES

DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "processed"
DATA_DIR.mkdir(parents=True, exist_ok=True)


def _sigmoid(x: np.ndarray) -> np.ndarray:
    """Numerically stable sigmoid function."""
    return 1.0 / (1.0 + np.exp(-np.clip(x, -500, 500)))


def generate_synthetic_data(n_samples: int = 2000, random_state: int = 42) -> pd.DataFrame:
    """
    Generate a balanced synthetic dataset for placement prediction.

    Strategy:
        1. Sample each feature independently from realistic distributions.
        2. Compute a latent "placement score" using a soft combination of
           normalised features run through a sigmoid — NO fixed threshold,
           NO manually assigned weight dominance.
        3. Inject Gaussian noise into the latent score so no single feature
           can deterministically decide the outcome.
        4. Oversample/undersample to guarantee a perfectly balanced dataset.

    Args:
        n_samples:    Total samples to generate (will be balanced 50/50).
        random_state: Seed for reproducibility.

    Returns:
        A pandas DataFrame with 12 feature columns + 'placement' target.
    """
    rng = np.random.RandomState(random_state)

    # ── 1. Generate raw features with realistic distributions ──────
    cgpa           = rng.uniform(4.0, 10.0, n_samples)
    backlogs       = rng.choice([0, 0, 0, 1, 1, 2, 3, 4, 5], size=n_samples)  # skew toward 0
    internships    = rng.choice([0, 0, 1, 1, 1, 2, 2, 3], size=n_samples)
    projects       = rng.randint(0, 6, n_samples)
    tech_skills    = rng.randint(1, 11, n_samples)
    comm_skills    = rng.randint(1, 11, n_samples)
    apt_skills     = rng.randint(1, 11, n_samples)
    certifications = rng.choice([0, 0, 1, 1, 2, 2, 3, 4, 5], size=n_samples)
    workshops      = rng.choice([0, 0, 1, 1, 2, 2, 3, 4, 5], size=n_samples)
    hackathon      = rng.binomial(1, 0.35, n_samples)   # ~35 % have hackathon exp
    leadership     = rng.binomial(1, 0.30, n_samples)   # ~30 % have leadership exp
    coding_score   = rng.uniform(10.0, 100.0, n_samples)

    # ── 2. Normalise every feature to [0, 1] ──────────────────────
    #    This ensures no single feature dominates due to scale alone.
    def norm(arr, lo, hi):
        return (arr - lo) / (hi - lo)

    cgpa_n    = norm(cgpa, 4.0, 10.0)
    back_n    = 1.0 - norm(backlogs, 0, 5)         # inverted: fewer is better
    intern_n  = norm(internships, 0, 3)
    proj_n    = norm(projects, 0, 5)
    tech_n    = norm(tech_skills, 1, 10)
    comm_n    = norm(comm_skills, 1, 10)
    apt_n     = norm(apt_skills, 1, 10)
    cert_n    = norm(certifications, 0, 5)
    work_n    = norm(workshops, 0, 5)
    hack_n    = hackathon.astype(float)
    lead_n    = leadership.astype(float)
    code_n    = norm(coding_score, 10.0, 100.0)

    # ── 3. Latent score — soft probabilistic combination ───────────
    #    Each normalised feature contributes roughly equally.
    #    We do NOT hard-code dominant weights.
    latent = (
        cgpa_n * 1.0
        + back_n * 0.9
        + intern_n * 0.8
        + proj_n * 0.7
        + tech_n * 0.8
        + comm_n * 0.7
        + apt_n * 0.6
        + cert_n * 0.5
        + work_n * 0.4
        + hack_n * 0.6
        + lead_n * 0.5
        + code_n * 0.9
    )

    # Centre around 0 for sigmoid input
    latent_centered = latent - np.median(latent)

    # ── 4. Add noise so the model can't learn exact rules ──────────
    noise = rng.normal(0, 0.8, n_samples)
    probability = _sigmoid(latent_centered + noise)

    # Stochastic placement decision
    placement = (rng.random(n_samples) < probability).astype(int)

    # ── 5. Balance the dataset to exactly 50/50 ────────────────────
    df = pd.DataFrame({
        "cgpa": np.round(cgpa, 2),
        "backlogs": backlogs,
        "internships": internships,
        "projects": projects,
        "tech_skills": tech_skills,
        "comm_skills": comm_skills,
        "apt_skills": apt_skills,
        "certifications": certifications,
        "workshops": workshops,
        "hackathon": hackathon,
        "leadership": leadership,
        "coding_score": np.round(coding_score, 2),
        "placement": placement,
    })

    placed     = df[df["placement"] == 1]
    not_placed = df[df["placement"] == 0]

    half = n_samples // 2
    if len(placed) >= half and len(not_placed) >= half:
        placed     = placed.sample(n=half, random_state=random_state)
        not_placed = not_placed.sample(n=half, random_state=random_state)
    elif len(placed) < half:
        placed     = placed.sample(n=half, replace=True, random_state=random_state)
        not_placed = not_placed.sample(n=half, random_state=random_state)
    else:
        placed     = placed.sample(n=half, random_state=random_state)
        not_placed = not_placed.sample(n=half, replace=True, random_state=random_state)

    df_balanced = pd.concat([placed, not_placed]).sample(frac=1, random_state=random_state).reset_index(drop=True)
    return df_balanced


from sklearn.compose import ColumnTransformer

def preprocess(df: pd.DataFrame, test_size: float = 0.2, random_state: int = 42):
    """
    Split and scale the data using a ColumnTransformer pipeline.
    Numerical features are scaled using StandardScaler.
    Binary features are passed through as-is.

    Returns:
        X_train_scaled, X_test_scaled, y_train, y_test, preprocessor_object
    """
    X = df[FEATURES]
    y = df["placement"]

    # Stratified split to maintain class balance
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )

    # Defining the transformation pipeline
    # StandardScaler ensures numerical features have 0 mean and 1 variance.
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), NUMERICAL_FEATURES),
            ('bin', 'passthrough', BINARY_FEATURES)
        ]
    )

    X_train_scaled = preprocessor.fit_transform(X_train)
    X_test_scaled  = preprocessor.transform(X_test)

    # Convert back to DataFrame if needed, or keep as numpy arrays.
    # Most sklearn models work with both, but numpy arrays are returned by default.

    return X_train_scaled, X_test_scaled, y_train, y_test, preprocessor


# ─── CLI Entry Point ──────────────────────────────────────────────
if __name__ == "__main__":
    print("Generating synthetic placement dataset (2000 balanced samples)...")
    df = generate_synthetic_data(n_samples=2000)

    csv_path = DATA_DIR / "placement_data.csv"
    df.to_csv(csv_path, index=False)
    print(f"Dataset saved to {csv_path}")
    print(f"Shape: {df.shape}")
    print(f"\nClass distribution:\n{df['placement'].value_counts()}")
    print(f"\nFeature statistics:\n{df.describe().round(2).to_string()}")
