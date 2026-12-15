## College Admission Portal (Python Backend + React Frontend)

# A complete college admission website with a **separate Python FastAPI backend**, a **separate React + Vite frontend**, root scripts to run both together, and built-in support to connect your own personal **SQLite, PostgreSQL, MySQL, or MongoDB** database.

## Project Structure

```text
college-admission-portal/
├── backend/                  # Standalone Python FastAPI REST API
│   ├── app/
│   │   ├── main.py           # FastAPI routes & CORS
│   │   ├── db.py             # Pluggable SQLite / Postgres / MySQL / MongoDB layer
│   │   ├── models.py         # SQLAlchemy ORM models
│   │   ├── schemas.py        # Pydantic validation schemas
│   │   └── seed.py           # Initial degree programs & helpers
│   ├── check_db.py           # Personal DB connection tester
│   ├── run.py                # Uvicorn launcher (port 5000)
│   ├── requirements.txt
│   ├── .env                  # Active backend + DB configuration
│   └── .env.example
├── frontend/                 # Standalone React + Vite web application
│   ├── src/
│   │   ├── api/client.js     # REST API client
│   │   ├── pages/            # Home, Programs, Apply, Track Status, Admin Portal
│   │   └── styles/main.css
│   ├── vite.config.js        # Dev server (port 5173) + /api proxy
│   └── .env.example
├── scripts/dev.js            # Run both frontend & backend together
├── DATABASE_SETUP.md         # Step-by-step guide for personal DBs
└── package.json
```

## Quick Start

### 1. Set up the Python Backend (`backend/`)
> Requires Python 3.10+ (`python --version`).

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python check_db.py
python run.py
```
The API will run at `http://localhost:5000` (interactive Swagger docs at `http://localhost:5000/docs`).

### 2. Set up the React Frontend (`frontend/`)
In a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
The website will open at `http://localhost:5173`.

### 3. Run Both Together (from `college-admission-portal/`)
Once `backend/.venv` and `frontend/node_modules` are installed:
```powershell
npm run dev
```

## Connecting Your Personal Database
See [DATABASE_SETUP.md](./DATABASE_SETUP.md). Switch `DB_TYPE` in `backend/.env` between `sqlite`, `postgres`, `mysql`, or `mongodb`.

## Admin Portal Login
- Go to **Admin Portal** in the top navigation bar.
- Default passkey: `admin123` (change `ADMIN_PASSKEY` in `backend/.env`).
