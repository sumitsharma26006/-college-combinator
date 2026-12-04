from datetime import datetime
import random
import string

INITIAL_PROGRAMS = [
    {
        "code": "BTECH-CSE",
        "title": "B.Tech in Computer Science & Engineering",
        "degree": "Undergraduate",
        "department": "School of Computing & AI",
        "duration": "4 Years (8 Semesters)",
        "annualFee": 145000,
        "seats": 180,
        "eligibility": "10+2 with Physics, Chemistry & Mathematics (minimum 60% aggregate) + JEE / State CET",
        "deadline": "2026-07-15",
        "description": (
            "Core computer science, algorithms, distributed systems, cloud engineering, "
            "and applied machine learning with industry capstone projects."
        ),
    },
    {
        "code": "BTECH-AIML",
        "title": "B.Tech in Artificial Intelligence & Data Science",
        "degree": "Undergraduate",
        "department": "School of Computing & AI",
        "duration": "4 Years (8 Semesters)",
        "annualFee": 155000,
        "seats": 120,
        "eligibility": "10+2 with PCM (minimum 65% aggregate) + Entrance Test",
        "deadline": "2026-07-15",
        "description": (
            "Focused track covering deep learning, statistical modeling, natural language "
            "processing, computer vision, and MLOps."
        ),
    },
    {
        "code": "BBA-FIN",
        "title": "Bachelor of Business Administration (BBA)",
        "degree": "Undergraduate",
        "department": "School of Management",
        "duration": "3 Years (6 Semesters)",
        "annualFee": 95000,
        "seats": 120,
        "eligibility": "10+2 in any stream with minimum 55% aggregate + Personal Interview",
        "deadline": "2026-07-25",
        "description": (
            "Management fundamentals, corporate finance, digital marketing, "
            "entrepreneurship, and summer corporate internships."
        ),
    },
    {
        "code": "BSC-DS",
        "title": "B.Sc (Hons) in Data Science & Analytics",
        "degree": "Undergraduate",
        "department": "School of Sciences",
        "duration": "3 Years (6 Semesters)",
        "annualFee": 88000,
        "seats": 90,
        "eligibility": "10+2 with Mathematics/Statistics (minimum 55% aggregate)",
        "deadline": "2026-07-30",
        "description": (
            "Applied statistics, Python/R programming, business intelligence, "
            "and quantitative research methodology."
        ),
    },
    {
        "code": "MBA-TECH",
        "title": "MBA in Business Analytics & Leadership",
        "degree": "Postgraduate",
        "department": "School of Management",
        "duration": "2 Years (4 Semesters)",
        "annualFee": 210000,
        "seats": 90,
        "eligibility": "Bachelor degree (minimum 50% aggregate) + CAT / MAT / CMAT / University Entrance",
        "deadline": "2026-06-30",
        "description": (
            "Executive management program blending strategic leadership, financial modeling, "
            "and enterprise analytics."
        ),
    },
    {
        "code": "MCA-CLD",
        "title": "Master of Computer Applications (MCA)",
        "degree": "Postgraduate",
        "department": "School of Computing & AI",
        "duration": "2 Years (4 Semesters)",
        "annualFee": 135000,
        "seats": 60,
        "eligibility": "BCA / B.Sc (CS/IT) or graduation with Mathematics (minimum 55% aggregate)",
        "deadline": "2026-07-10",
        "description": (
            "Full-stack software engineering, cloud architecture, cybersecurity, "
            "and enterprise application development."
        ),
    },
]

VALID_STATUSES = [
    "Submitted",
    "Under Review",
    "Shortlisted",
    "Accepted",
    "Waitlisted",
    "Rejected",
]


def generate_reference_id() -> str:
    year = datetime.utcnow().year
    rand = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"ADM-{year}-{rand}"
