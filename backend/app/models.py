from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.orm import declarative_base

Base = declarative_base()


def utc_now():
    return datetime.now(timezone.utc)


class ProgramModel(Base):
    __tablename__ = "programs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String(64), nullable=False, unique=True, index=True)
    title = Column(String(255), nullable=False)
    degree = Column(String(64), nullable=False)
    department = Column(String(255), nullable=False)
    duration = Column(String(128), nullable=False)
    annual_fee = Column(Integer, nullable=False)
    seats = Column(Integer, nullable=False)
    eligibility = Column(Text, nullable=False)
    deadline = Column(String(32), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)


class ApplicationModel(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, autoincrement=True)
    reference_id = Column(String(64), nullable=False, unique=True, index=True)
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(64), nullable=False)
    date_of_birth = Column(String(32), nullable=False)
    gender = Column(String(32), nullable=False)
    address = Column(Text, nullable=False)
    city = Column(String(128), nullable=False)
    state = Column(String(128), nullable=False)
    previous_school = Column(String(255), nullable=False)
    board_or_university = Column(String(255), nullable=False)
    passing_year = Column(Integer, nullable=False)
    percentage_or_cgpa = Column(String(64), nullable=False)
    entrance_exam = Column(String(128), default="")
    entrance_score = Column(String(64), default="")
    program_code = Column(String(64), nullable=False, index=True)
    secondary_program_code = Column(String(64), default="")
    intake_term = Column(String(64), nullable=False)
    statement_of_purpose = Column(Text, nullable=False)
    status = Column(String(64), nullable=False, default="Submitted", index=True)
    reviewer_remarks = Column(
        Text,
        default="Application received and queued for initial verification.",
    )
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
    )
