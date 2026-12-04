from datetime import datetime, timezone
import os
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import quote_plus

from bson import ObjectId
from pymongo import MongoClient
from sqlalchemy import create_engine, func, or_, select, text
from sqlalchemy.orm import sessionmaker

from .models import ApplicationModel, Base, ProgramModel
from .seed import INITIAL_PROGRAMS, generate_reference_id


def _iso(dt: Any) -> str:
    if isinstance(dt, datetime):
        return dt.isoformat()
    return str(dt or "")


def _normalize_sql_program(row: ProgramModel) -> Dict[str, Any]:
    return {
        "id": row.id,
        "code": row.code,
        "title": row.title,
        "degree": row.degree,
        "department": row.department,
        "duration": row.duration,
        "annualFee": int(row.annual_fee),
        "seats": int(row.seats),
        "eligibility": row.eligibility,
        "deadline": row.deadline,
        "description": row.description,
        "createdAt": _iso(row.created_at),
    }


def _normalize_sql_application(
    row: ApplicationModel, program_map: Dict[str, str]
) -> Dict[str, Any]:
    return {
        "id": row.id,
        "referenceId": row.reference_id,
        "fullName": row.full_name,
        "email": row.email,
        "phone": row.phone,
        "dateOfBirth": row.date_of_birth,
        "gender": row.gender,
        "address": row.address,
        "city": row.city,
        "state": row.state,
        "previousSchool": row.previous_school,
        "boardOrUniversity": row.board_or_university,
        "passingYear": int(row.passing_year),
        "percentageOrCgpa": row.percentage_or_cgpa,
        "entranceExam": row.entrance_exam or "",
        "entranceScore": row.entrance_score or "",
        "programCode": row.program_code,
        "programTitle": program_map.get(row.program_code, row.program_code),
        "secondaryProgramCode": row.secondary_program_code or "",
        "intakeTerm": row.intake_term,
        "statementOfPurpose": row.statement_of_purpose,
        "status": row.status,
        "reviewerRemarks": row.reviewer_remarks or "",
        "createdAt": _iso(row.created_at),
        "updatedAt": _iso(row.updated_at),
    }


class SqlAlchemyDatabase:
    def __init__(self, db_type: str, url: str, db_name: str, is_sqlite: bool = False):
        self.db_type = db_type
        self.url = url
        self.db_name = db_name
        connect_args = {"check_same_thread": False} if is_sqlite else {}
        self.engine = create_engine(url, pool_pre_ping=True, connect_args=connect_args)
        self.SessionLocal = sessionmaker(bind=self.engine, autoflush=False, autocommit=False)

    def init(self) -> None:
        with self.engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        Base.metadata.create_all(bind=self.engine)

        with self.SessionLocal() as session:
            count = session.scalar(select(func.count(ProgramModel.id)))
            if count == 0:
                for p in INITIAL_PROGRAMS:
                    session.add(
                        ProgramModel(
                            code=p["code"],
                            title=p["title"],
                            degree=p["degree"],
                            department=p["department"],
                            duration=p["duration"],
                            annual_fee=p["annualFee"],
                            seats=p["seats"],
                            eligibility=p["eligibility"],
                            deadline=p["deadline"],
                            description=p["description"],
                        )
                    )
                session.commit()

    def get_info(self) -> Dict[str, Any]:
        return {
            "dbType": self.db_type,
            "connected": True,
            "databaseName": self.db_name,
        }

    def list_programs(
        self, degree: Optional[str] = None, search: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        with self.SessionLocal() as session:
            stmt = select(ProgramModel)
            if degree and degree != "All":
                stmt = stmt.where(ProgramModel.degree == degree)
            if search and search.strip():
                pattern = f"%{search.strip().lower()}%"
                stmt = stmt.where(
                    or_(
                        func.lower(ProgramModel.title).like(pattern),
                        func.lower(ProgramModel.department).like(pattern),
                        func.lower(ProgramModel.code).like(pattern),
                    )
                )
            stmt = stmt.order_by(ProgramModel.degree.asc(), ProgramModel.title.asc())
            rows = session.scalars(stmt).all()
            return [_normalize_sql_program(r) for r in rows]

    def get_program_by_code(self, code: str) -> Optional[Dict[str, Any]]:
        with self.SessionLocal() as session:
            row = session.scalar(
                select(ProgramModel).where(ProgramModel.code == code.upper())
            )
            return _normalize_sql_program(row) if row else None

    def create_program(self, data: Dict[str, Any]) -> Dict[str, Any]:
        with self.SessionLocal() as session:
            program = ProgramModel(
                code=data["code"].upper(),
                title=data["title"],
                degree=data["degree"],
                department=data["department"],
                duration=data["duration"],
                annual_fee=int(data["annualFee"]),
                seats=int(data["seats"]),
                eligibility=data["eligibility"],
                deadline=data["deadline"],
                description=data["description"],
            )
            session.add(program)
            session.commit()
            session.refresh(program)
            return _normalize_sql_program(program)

    def _program_map(self, session) -> Dict[str, str]:
        rows = session.execute(select(ProgramModel.code, ProgramModel.title)).all()
        return {code: title for code, title in rows}

    def create_application(self, data: Dict[str, Any]) -> Dict[str, Any]:
        with self.SessionLocal() as session:
            app_row = ApplicationModel(
                reference_id=generate_reference_id(),
                full_name=data["fullName"].strip(),
                email=data["email"].strip().lower(),
                phone=data["phone"].strip(),
                date_of_birth=data["dateOfBirth"],
                gender=data["gender"],
                address=data["address"].strip(),
                city=data["city"].strip(),
                state=data["state"].strip(),
                previous_school=data["previousSchool"].strip(),
                board_or_university=data["boardOrUniversity"].strip(),
                passing_year=int(data["passingYear"]),
                percentage_or_cgpa=str(data["percentageOrCgpa"]).strip(),
                entrance_exam=(data.get("entranceExam") or "").strip(),
                entrance_score=(data.get("entranceScore") or "").strip(),
                program_code=data["programCode"].upper(),
                secondary_program_code=(data.get("secondaryProgramCode") or "").upper(),
                intake_term=data["intakeTerm"],
                statement_of_purpose=data["statementOfPurpose"].strip(),
                status="Submitted",
                reviewer_remarks="Application received and queued for initial verification.",
            )
            session.add(app_row)
            session.commit()
            session.refresh(app_row)
            pmap = self._program_map(session)
            return _normalize_sql_application(app_row, pmap)

    def track_application(self, reference_id: str, email: str) -> Optional[Dict[str, Any]]:
        with self.SessionLocal() as session:
            row = session.scalar(
                select(ApplicationModel).where(
                    func.upper(ApplicationModel.reference_id) == reference_id.strip().upper(),
                    func.lower(ApplicationModel.email) == email.strip().lower(),
                )
            )
            if not row:
                return None
            pmap = self._program_map(session)
            return _normalize_sql_application(row, pmap)

    def list_applications(
        self,
        status: Optional[str] = None,
        program_code: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        with self.SessionLocal() as session:
            stmt = select(ApplicationModel)
            if status and status != "All":
                stmt = stmt.where(ApplicationModel.status == status)
            if program_code and program_code != "All":
                stmt = stmt.where(ApplicationModel.program_code == program_code)
            if search and search.strip():
                pattern = f"%{search.strip().lower()}%"
                stmt = stmt.where(
                    or_(
                        func.lower(ApplicationModel.full_name).like(pattern),
                        func.lower(ApplicationModel.email).like(pattern),
                        func.lower(ApplicationModel.reference_id).like(pattern),
                    )
                )
            stmt = stmt.order_by(ApplicationModel.created_at.desc())
            rows = session.scalars(stmt).all()
            pmap = self._program_map(session)
            return [_normalize_sql_application(r, pmap) for r in rows]

    def get_application_by_id(self, app_id: str) -> Optional[Dict[str, Any]]:
        try:
            numeric_id = int(app_id)
        except ValueError:
            return None
        with self.SessionLocal() as session:
            row = session.get(ApplicationModel, numeric_id)
            if not row:
                return None
            pmap = self._program_map(session)
            return _normalize_sql_application(row, pmap)

    def update_application_status(
        self, app_id: str, status: str, reviewer_remarks: Optional[str]
    ) -> Optional[Dict[str, Any]]:
        try:
            numeric_id = int(app_id)
        except ValueError:
            return None
        with self.SessionLocal() as session:
            row = session.get(ApplicationModel, numeric_id)
            if not row:
                return None
            row.status = status
            row.reviewer_remarks = reviewer_remarks or ""
            row.updated_at = datetime.now(timezone.utc)
            session.commit()
            session.refresh(row)
            pmap = self._program_map(session)
            return _normalize_sql_application(row, pmap)

    def get_stats(self) -> Dict[str, Any]:
        with self.SessionLocal() as session:
            total_apps = session.scalar(select(func.count(ApplicationModel.id))) or 0
            total_programs = session.scalar(select(func.count(ProgramModel.id))) or 0
            status_rows = session.execute(
                select(ApplicationModel.status, func.count(ApplicationModel.id)).group_by(
                    ApplicationModel.status
                )
            ).all()
            prog_rows = session.execute(
                select(
                    ApplicationModel.program_code,
                    func.count(ApplicationModel.id),
                ).group_by(ApplicationModel.program_code)
            ).all()
            pmap = self._program_map(session)

            return {
                "totalApplications": int(total_apps),
                "totalPrograms": int(total_programs),
                "byStatus": {status: int(cnt) for status, cnt in status_rows},
                "byProgram": sorted(
                    [
                        {
                            "code": code,
                            "title": pmap.get(code, code),
                            "count": int(cnt),
                        }
                        for code, cnt in prog_rows
                    ],
                    key=lambda x: x["count"],
                    reverse=True,
                ),
            }

    def close(self) -> None:
        self.engine.dispose()


class MongoDatabase:
    def __init__(self, uri: str, db_name: str):
        self.db_type = "mongodb"
        self.uri = uri
        self.db_name = db_name
        self.client: Optional[MongoClient] = None
        self.db = None

    def init(self) -> None:
        self.client = MongoClient(self.uri, serverSelectionTimeoutMS=5000)
        self.client.admin.command("ping")
        self.db = self.client[self.db_name]
        self.db.programs.create_index("code", unique=True)
        self.db.applications.create_index("referenceId", unique=True)

        if self.db.programs.count_documents({}) == 0:
            now = datetime.now(timezone.utc).isoformat()
            self.db.programs.insert_many([{**p, "createdAt": now} for p in INITIAL_PROGRAMS])

    def get_info(self) -> Dict[str, Any]:
        return {
            "dbType": "mongodb",
            "connected": self.db is not None,
            "databaseName": self.db_name,
        }

    def _normalize_program(self, doc: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": str(doc["_id"]),
            "code": doc["code"],
            "title": doc["title"],
            "degree": doc["degree"],
            "department": doc["department"],
            "duration": doc["duration"],
            "annualFee": int(doc["annualFee"]),
            "seats": int(doc["seats"]),
            "eligibility": doc["eligibility"],
            "deadline": doc["deadline"],
            "description": doc["description"],
            "createdAt": doc.get("createdAt", ""),
        }

    def _program_map(self) -> Dict[str, str]:
        return {
            d["code"]: d["title"]
            for d in self.db.programs.find({}, {"code": 1, "title": 1})
        }

    def _normalize_application(
        self, doc: Dict[str, Any], pmap: Dict[str, str]
    ) -> Dict[str, Any]:
        return {
            "id": str(doc["_id"]),
            "referenceId": doc["referenceId"],
            "fullName": doc["fullName"],
            "email": doc["email"],
            "phone": doc["phone"],
            "dateOfBirth": doc["dateOfBirth"],
            "gender": doc["gender"],
            "address": doc["address"],
            "city": doc["city"],
            "state": doc["state"],
            "previousSchool": doc["previousSchool"],
            "boardOrUniversity": doc["boardOrUniversity"],
            "passingYear": int(doc["passingYear"]),
            "percentageOrCgpa": doc["percentageOrCgpa"],
            "entranceExam": doc.get("entranceExam", ""),
            "entranceScore": doc.get("entranceScore", ""),
            "programCode": doc["programCode"],
            "programTitle": pmap.get(doc["programCode"], doc["programCode"]),
            "secondaryProgramCode": doc.get("secondaryProgramCode", ""),
            "intakeTerm": doc["intakeTerm"],
            "statementOfPurpose": doc["statementOfPurpose"],
            "status": doc["status"],
            "reviewerRemarks": doc.get("reviewerRemarks", ""),
            "createdAt": doc.get("createdAt", ""),
            "updatedAt": doc.get("updatedAt", ""),
        }

    def list_programs(
        self, degree: Optional[str] = None, search: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        query: Dict[str, Any] = {}
        if degree and degree != "All":
            query["degree"] = degree
        if search and search.strip():
            regex = {"$regex": search.strip(), "$options": "i"}
            query["$or"] = [{"title": regex}, {"department": regex}, {"code": regex}]
        docs = self.db.programs.find(query).sort([("degree", 1), ("title", 1)])
        return [self._normalize_program(d) for d in docs]

    def get_program_by_code(self, code: str) -> Optional[Dict[str, Any]]:
        doc = self.db.programs.find_one({"code": code.upper()})
        return self._normalize_program(doc) if doc else None

    def create_program(self, data: Dict[str, Any]) -> Dict[str, Any]:
        doc = {
            "code": data["code"].upper(),
            "title": data["title"],
            "degree": data["degree"],
            "department": data["department"],
            "duration": data["duration"],
            "annualFee": int(data["annualFee"]),
            "seats": int(data["seats"]),
            "eligibility": data["eligibility"],
            "deadline": data["deadline"],
            "description": data["description"],
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        res = self.db.programs.insert_one(doc)
        doc["_id"] = res.inserted_id
        return self._normalize_program(doc)

    def create_application(self, data: Dict[str, Any]) -> Dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        doc = {
            "referenceId": generate_reference_id(),
            "fullName": data["fullName"].strip(),
            "email": data["email"].strip().lower(),
            "phone": data["phone"].strip(),
            "dateOfBirth": data["dateOfBirth"],
            "gender": data["gender"],
            "address": data["address"].strip(),
            "city": data["city"].strip(),
            "state": data["state"].strip(),
            "previousSchool": data["previousSchool"].strip(),
            "boardOrUniversity": data["boardOrUniversity"].strip(),
            "passingYear": int(data["passingYear"]),
            "percentageOrCgpa": str(data["percentageOrCgpa"]).strip(),
            "entranceExam": (data.get("entranceExam") or "").strip(),
            "entranceScore": (data.get("entranceScore") or "").strip(),
            "programCode": data["programCode"].upper(),
            "secondaryProgramCode": (data.get("secondaryProgramCode") or "").upper(),
            "intakeTerm": data["intakeTerm"],
            "statementOfPurpose": data["statementOfPurpose"].strip(),
            "status": "Submitted",
            "reviewerRemarks": "Application received and queued for initial verification.",
            "createdAt": now,
            "updatedAt": now,
        }
        res = self.db.applications.insert_one(doc)
        doc["_id"] = res.inserted_id
        return self._normalize_application(doc, self._program_map())

    def track_application(self, reference_id: str, email: str) -> Optional[Dict[str, Any]]:
        doc = self.db.applications.find_one(
            {
                "referenceId": reference_id.strip().upper(),
                "email": email.strip().lower(),
            }
        )
        if not doc:
            return None
        return self._normalize_application(doc, self._program_map())

    def list_applications(
        self,
        status: Optional[str] = None,
        program_code: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        query: Dict[str, Any] = {}
        if status and status != "All":
            query["status"] = status
        if program_code and program_code != "All":
            query["programCode"] = program_code
        if search and search.strip():
            regex = {"$regex": search.strip(), "$options": "i"}
            query["$or"] = [{"fullName": regex}, {"email": regex}, {"referenceId": regex}]
        docs = self.db.applications.find(query).sort("createdAt", -1)
        pmap = self._program_map()
        return [self._normalize_application(d, pmap) for d in docs]

    def get_application_by_id(self, app_id: str) -> Optional[Dict[str, Any]]:
        if not ObjectId.is_valid(app_id):
            return None
        doc = self.db.applications.find_one({"_id": ObjectId(app_id)})
        if not doc:
            return None
        return self._normalize_application(doc, self._program_map())

    def update_application_status(
        self, app_id: str, status: str, reviewer_remarks: Optional[str]
    ) -> Optional[Dict[str, Any]]:
        if not ObjectId.is_valid(app_id):
            return None
        self.db.applications.update_one(
            {"_id": ObjectId(app_id)},
            {
                "$set": {
                    "status": status,
                    "reviewerRemarks": reviewer_remarks or "",
                    "updatedAt": datetime.now(timezone.utc).isoformat(),
                }
            },
        )
        return self.get_application_by_id(app_id)

    def get_stats(self) -> Dict[str, Any]:
        total_apps = self.db.applications.count_documents({})
        total_programs = self.db.programs.count_documents({})
        status_agg = list(
            self.db.applications.aggregate([{"$group": {"_id": "$status", "count": {"$sum": 1}}}])
        )
        prog_agg = list(
            self.db.applications.aggregate(
                [
                    {"$group": {"_id": "$programCode", "count": {"$sum": 1}}},
                    {"$sort": {"count": -1}},
                ]
            )
        )
        pmap = self._program_map()
        return {
            "totalApplications": total_apps,
            "totalPrograms": total_programs,
            "byStatus": {item["_id"]: item["count"] for item in status_agg},
            "byProgram": [
                {
                    "code": item["_id"],
                    "title": pmap.get(item["_id"], item["_id"]),
                    "count": item["count"],
                }
                for item in prog_agg
            ],
        }

    def close(self) -> None:
        if self.client:
            self.client.close()
            self.client = None


def create_database_from_env():
    db_type = os.getenv("DB_TYPE", "sqlite").strip().lower()

    if db_type == "sqlite":
        sqlite_path = Path(os.getenv("SQLITE_PATH", "./data/admissions.db")).resolve()
        sqlite_path.parent.mkdir(parents=True, exist_ok=True)
        return SqlAlchemyDatabase(
            db_type="sqlite",
            url=f"sqlite:///{sqlite_path.as_posix()}",
            db_name=sqlite_path.name,
            is_sqlite=True,
        )

    if db_type in ("postgres", "postgresql"):
        url = os.getenv("DATABASE_URL", "").strip()
        if not url:
            raise ValueError("DB_TYPE=postgres requires DATABASE_URL in backend/.env")
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        db_name = url.rsplit("/", 1)[-1].split("?")[0] or "postgres"
        return SqlAlchemyDatabase(db_type="postgres", url=url, db_name=db_name)

    if db_type in ("mysql", "mariadb"):
        url = os.getenv("MYSQL_URL", "").strip()
        if url:
            if url.startswith("mysql://"):
                url = url.replace("mysql://", "mysql+pymysql://", 1)
            db_name = url.rsplit("/", 1)[-1].split("?")[0] or "mysql"
        else:
            host = os.getenv("MYSQL_HOST", "localhost")
            port = os.getenv("MYSQL_PORT", "3306")
            user = os.getenv("MYSQL_USER", "")
            password = quote_plus(os.getenv("MYSQL_PASSWORD", ""))
            db_name = os.getenv("MYSQL_DATABASE", "college_admissions")
            if not user or not db_name:
                raise ValueError(
                    "DB_TYPE=mysql requires MYSQL_URL or MYSQL_HOST + MYSQL_USER + MYSQL_DATABASE in backend/.env"
                )
            url = f"mysql+pymysql://{user}:{password}@{host}:{port}/{db_name}"
        return SqlAlchemyDatabase(db_type="mysql", url=url, db_name=db_name)

    if db_type in ("mongodb", "mongo"):
        uri = os.getenv("MONGODB_URI", "").strip()
        if not uri:
            raise ValueError("DB_TYPE=mongodb requires MONGODB_URI in backend/.env")
        db_name = os.getenv("MONGODB_DB_NAME", "college_admissions").strip()
        return MongoDatabase(uri=uri, db_name=db_name)

    raise ValueError(
        f"Unsupported DB_TYPE '{db_type}'. Choose one of: sqlite, postgres, mysql, mongodb."
    )
