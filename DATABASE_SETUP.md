# Personal Database Connection Guide

The Python FastAPI backend (`backend/`) is database-agnostic. By default it uses **SQLite** so everything works immediately with zero external installation, and you can switch to **your own personal PostgreSQL, MySQL, or MongoDB** database by editing only `backend/.env`.

All tables/collections and initial academic programs are **created automatically** on startup!

---

## Option 1: SQLite (Default — Zero Setup)
`backend/.env`:
```env
DB_TYPE=sqlite
SQLITE_PATH=./data/admissions.db
```
Your data is saved locally inside `backend/data/admissions.db`.

---

## Option 2: Connect Your Personal PostgreSQL (Local, Supabase, Neon, Railway)
1. Create an empty database (for example, `college_admissions`).
2. Edit `backend/.env`:
```env
DB_TYPE=postgres
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/college_admissions
```
> For **Supabase** or **Neon**, paste your project's PostgreSQL connection string into `DATABASE_URL`.

---

## Option 3: Connect Your Personal MySQL / MariaDB (Local MySQL, XAMPP, PlanetScale, Aiven)
1. Create an empty database (for example, `CREATE DATABASE college_admissions;`).
2. Edit `backend/.env`:
```env
DB_TYPE=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=YOUR_PASSWORD
MYSQL_DATABASE=college_admissions
```
*(Or set `MYSQL_URL=mysql://root:YOUR_PASSWORD@localhost:3306/college_admissions`.)*

---

## Option 4: Connect Your Personal MongoDB (Local MongoDB or MongoDB Atlas)
Edit `backend/.env`:
```env
DB_TYPE=mongodb
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=college_admissions
```

---

## Test Your Database Connection Anytime
From `backend/`:
```powershell
.\.venv\Scripts\python.exe check_db.py
```
If the connection succeeds, you will see `Connection successful!` and the active database name. The live website header and Admin Portal also display which database is currently connected (`DB: SQLITE`, `DB: POSTGRES`, `DB: MYSQL`, or `DB: MONGODB`).
