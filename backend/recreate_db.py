import os
import sys

# Ensure we can import from 'app'
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.session import engine
from app.db.base import Base
from app.models.user_progress import UserProgress

def recreate():
    print("Recreating database schema...")
    # Drop and recreate all tables managed by Base
    Base.metadata.drop_all(bind=engine)
    print("Old tables dropped.")
    Base.metadata.create_all(bind=engine)
    print("New tables created with fresh schema.")
    print("DONE: UserProgress table now includes ALL required columns.")

if __name__ == "__main__":
    recreate()
