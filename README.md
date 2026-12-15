# Ayan Sharma Portfolio

A cinematic, responsive portfolio built with React, TypeScript, FastAPI, and PostgreSQL.

## Stack

- React + TypeScript + Vite for the interface and scroll-driven project orbit.
- FastAPI + SQLAlchemy for the portfolio API.
- PostgreSQL for project content and contact messages.
- The API also supports SQLite as a convenient local fallback when `DATABASE_URL` is not set.

## Local setup

1. Install frontend packages:

   ```powershell
   npm install
   ```

2. Create and activate a Python environment, then install the API packages:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install -r requirements.txt
   ```

3. Copy `.env.example` to `.env` and set the PostgreSQL connection string for your local database. Create a database named `ayan_portfolio` in pgAdmin first. For a quick local preview, leave `DATABASE_URL` unset and the API will use `portfolio.db` (SQLite).

4. Open two terminals in the project folder and start the API and frontend:

   ```powershell
   python -m api.run
   ```

   ```powershell
   npm run dev
   ```

Open the Vite URL shown in the frontend terminal. On its first start, the API creates the schema and seeds the three featured projects. API docs are available at `http://127.0.0.1:8001/docs`.

## API

- `GET /api/health` — service status.
- `GET /api/projects` — featured projects and case studies.
- `POST /api/contact` — validates and stores a contact message.

Contact messages contain personal information. Keep the database private, use environment variables for credentials, and only deploy the API with HTTPS and an appropriate data-retention policy.

## Resume and media

The resume PDF and its preview image are served from `public/assets/`. Update both when replacing the CV.
