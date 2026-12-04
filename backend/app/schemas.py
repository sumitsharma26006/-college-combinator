from typing import Optional
from pydantic import BaseModel, Field


class ProgramCreate(BaseModel):
    code: str = Field(..., min_length=2, max_length=64)
    title: str = Field(..., min_length=2)
    degree: str = Field(..., min_length=2)
    department: str = Field(..., min_length=2)
    duration: str = Field(..., min_length=2)
    annualFee: int = Field(..., ge=0)
    seats: int = Field(..., ge=1)
    eligibility: str = Field(..., min_length=2)
    deadline: str = Field(..., min_length=4)
    description: str = Field(..., min_length=5)


class ApplicationCreate(BaseModel):
    fullName: str = Field(..., min_length=2)
    email: str = Field(..., min_length=5)
    phone: str = Field(..., min_length=5)
    dateOfBirth: str = Field(..., min_length=4)
    gender: str = Field(..., min_length=1)
    address: str = Field(..., min_length=2)
    city: str = Field(..., min_length=1)
    state: str = Field(..., min_length=1)
    previousSchool: str = Field(..., min_length=2)
    boardOrUniversity: str = Field(..., min_length=2)
    passingYear: int = Field(..., ge=1990, le=2030)
    percentageOrCgpa: str = Field(..., min_length=1)
    entranceExam: Optional[str] = ""
    entranceScore: Optional[str] = ""
    programCode: str = Field(..., min_length=2)
    secondaryProgramCode: Optional[str] = ""
    intakeTerm: str = Field(..., min_length=2)
    statementOfPurpose: str = Field(..., min_length=10)


class ApplicationStatusUpdate(BaseModel):
    status: str
    reviewerRemarks: Optional[str] = ""
