import sqlite3
import os

db_path = "sql_app.db"
if not os.path.exists(db_path):
    print("Database file does not exist.")
    exit()

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    print(f"Tables: {tables}")

    cursor.execute("PRAGMA table_info(user_progress);")
    columns = cursor.fetchall()
    print("Schema for user_progress:")
    for col in columns:
        print(col)

    cursor.execute("SELECT COUNT(*) FROM user_progress")
    count = cursor.fetchone()[0]
    print(f"Total records in user_progress: {count}")

    if count > 0:
        cursor.execute("SELECT * FROM user_progress LIMIT 1")
        row = cursor.fetchone()
        colnames = [description[0] for description in cursor.description]
        print(f"Columns: {colnames}")
        print(f"First row: {row}")

except Exception as e:
    print(f"Error: {e}")

conn.close()
