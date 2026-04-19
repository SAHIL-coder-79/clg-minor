import sys
import os

# Add the current directory to sys.path to import app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.user_progress import UserProgress
from app.schemas.user_progress import UserProgressCreate

def verify():
    print("Initializing database...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

    db = SessionLocal()
    try:
        print("Testing data insertion...")
        test_data = UserProgressCreate(
            user_id="test_user_123",
            cgpa=8.5,
            skills_score=75.0,
            projects=3,
            internships=1,
            communication=8.0,
            probability=0.85,
            readiness_score=80.0
        )
        
        db_progress = UserProgress(**test_data.model_dump())
        db.add(db_progress)
        db.commit()
        db.refresh(db_progress)
        
        print(f"Data inserted successfully! ID: {db_progress.id}, Date: {db_progress.date}")
        
        # Verify retrieval
        retrieved = db.query(UserProgress).filter(UserProgress.user_id == "test_user_123").all()
        if retrieved:
            print(f"Verified retrieval for user: {retrieved[0].user_id}")
            # Test Aggregation Logic
            scores = [r.readiness_score for r in retrieved]
            avg = sum(scores) / len(scores)
            latest = retrieved[-1].readiness_score
            print(f"Calculated Stats - Avg: {avg}, Latest: {latest}")
        else:
            print("Failed to retrieve data!")
            
    except Exception as e:
        print(f"Error during verification: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    verify()
