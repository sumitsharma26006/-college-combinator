from contextlib import asynccontextmanager
from datetime import datetime, timezone
import os
import re
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .db import create_database_from_env
from .schemas import ApplicationCreate, ApplicationStatusUpdate, ProgramCreate
from .seed import VALID_STATUSES

load_dotenv()

COLLEGE_NAME = os.getenv("COLLEGE_NAME", "College Combinator")
CLIENT_ORIGIN = os.getenv("CLIENT_ORIGIN", "http://localhost:5173")

db = create_database_from_env()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init()
    info = db.get_info()
    print(f"Admissions Python Backend connected to {info['dbType'].upper()} ({info['databaseName']})")
    yield
    db.close()


app = FastAPI(
    title="College Admission Portal API",
    version="1.0.0",
    description="Standalone Python FastAPI backend with pluggable SQLite, PostgreSQL, MySQL, and MongoDB support.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in CLIENT_ORIGIN.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def require_admin(
    x_admin_passkey: Optional[str] = Header(default=None),
    authorization: Optional[str] = Header(default=None),
):
    configured = os.getenv("ADMIN_PASSKEY", "admin123")
    provided = x_admin_passkey or ""
    if not provided and authorization and authorization.startswith("Bearer "):
        provided = authorization[7:].strip()
    if not provided or provided != configured:
        raise HTTPException(status_code=401, detail="Unauthorized: invalid or missing admin passkey.")
    return True


@app.get("/api/health")
def health_check():
    info = db.get_info()
    return {
        "status": "ok",
        "backend": "python-fastapi",
        "collegeName": COLLEGE_NAME,
        **info,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/admin/verify")
def verify_admin(_authorized: bool = Depends(require_admin)):
    return {
        "authenticated": True,
        "dbInfo": db.get_info(),
    }


@app.get("/api/programs")
def list_programs(
    degree: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
):
    return {"programs": db.list_programs(degree=degree, search=search)}


@app.get("/api/programs/{code}")
def get_program(code: str):
    program = db.get_program_by_code(code)
    if not program:
        raise HTTPException(status_code=404, detail="Program not found.")
    return {"program": program}


@app.post("/api/programs", status_code=201)
def create_program(payload: ProgramCreate, _authorized: bool = Depends(require_admin)):
    existing = db.get_program_by_code(payload.code)
    if existing:
        raise HTTPException(status_code=409, detail="A program with this code already exists.")
    program = db.create_program(payload.model_dump())
    return {"program": program}


@app.post("/api/applications", status_code=201)
def submit_application(payload: ApplicationCreate):
    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", payload.email.strip()):
        raise HTTPException(status_code=400, detail="Please provide a valid email address.")

    program = db.get_program_by_code(payload.programCode)
    if not program:
        raise HTTPException(status_code=400, detail="Selected program does not exist.")

    application = db.create_application(payload.model_dump())
    return {
        "message": "Application submitted successfully.",
        "application": application,
    }


@app.get("/api/applications/track")
def track_application(
    referenceId: str = Query(..., min_length=3),
    email: str = Query(..., min_length=5),
):
    application = db.track_application(referenceId, email)
    if not application:
        raise HTTPException(
            status_code=404,
            detail="No application matched that Reference ID and Email.",
        )
    return {"application": application}


@app.get("/api/applications/stats")
def get_stats(_authorized: bool = Depends(require_admin)):
    return {"stats": db.get_stats()}


@app.get("/api/applications")
def list_applications(
    status: Optional[str] = Query(default=None),
    programCode: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    _authorized: bool = Depends(require_admin),
):
    return {
        "applications": db.list_applications(
            status=status,
            program_code=programCode,
            search=search,
        )
    }


@app.patch("/api/applications/{app_id}/status")
def update_application_status(
    app_id: str,
    payload: ApplicationStatusUpdate,
    _authorized: bool = Depends(require_admin),
):
    if payload.status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Allowed values: {', '.join(VALID_STATUSES)}",
        )
    updated = db.update_application_status(app_id, payload.status, payload.reviewerRemarks)
    if not updated:
        raise HTTPException(status_code=404, detail="Application not found.")
    return {"application": updated}
