import os
from dotenv import load_dotenv
from app.db import create_database_from_env

load_dotenv()


def main():
    db_type = os.getenv("DB_TYPE", "sqlite")
    print(f"Testing Python backend database connection (DB_TYPE={db_type})...")
    db = create_database_from_env()
    try:
        db.init()
        info = db.get_info()
        programs = db.list_programs()
        print("Connection successful!")
        print("Database details:", info)
        print(f"Seeded/available programs count: {len(programs)}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
