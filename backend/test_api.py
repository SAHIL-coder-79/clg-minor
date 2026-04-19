import sys, traceback
sys.path.append('d:/CLG MINOR/backend')

try:
    from app.services.skill_gap_service import SkillGapService
    from app.services.ml_service import MLService
    from app.main import app
    from fastapi.testclient import TestClient

    client = TestClient(app)

    data = {
        'cgpa': 9.2, 
        'backlogs': 0, 
        'internships': 2, 
        'projects': 3, 
        'tech_skills': 9, 
        'comm_skills': 9, 
        'apt_skills': 8, 
        'certifications': 2, 
        'workshops': 2, 
        'hackathon': 1, 
        'leadership': 1, 
        'coding_score': 95
    }

    response = client.post('/api/v1/skill-gap-analysis', json=data)
    with open('error_log_v2.txt', 'w', encoding='utf-8') as f:
        f.write(f"STATUS CODE: {response.status_code}\n")
        if response.status_code != 200:
            f.write(f"ERROR: {response.json()}\n")
        else:
            f.write("SUCCESS\n")
except Exception as e:
    with open('error_log_v2.txt', 'w', encoding='utf-8') as f:
        traceback.print_exc(file=f)
