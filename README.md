# AgriShield

Full-stack AgriTech app for monitoring plant health.

- Frontend: HTML + CSS + Vanilla JS
- API/Auth: Node.js + Express + TypeScript + SQLite
- Compute service: Python FastAPI (with TS fallback if Python is unavailable)

## Project Structure

- `frontend/` static web app
- `backend-ts/` API + auth + SQLite + static file serving
- `backend-py/` compute/scoring service
- `render.yaml` Render Blueprint for web deployment

## Run Locally

### Option A: Docker Compose (recommended)

```bash
docker compose up --build
```

Then open:

- App: `http://localhost:8000`
- TS API health: `http://localhost:8000/api/health`
- Python health: `http://localhost:8001/health`

Demo account seeded on first run:

- Email: `demo@agrishield.io`
- Password: `demo1234`

### Option B: Run each backend manually

TS API:

```bash
cd backend-ts
npm install
npm run dev
```

Python compute:

```bash
cd backend-py
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

## Publish to the Web (Render)

This repository includes `render.yaml`, which deploys:

1. `agrishield-python` (FastAPI service)
2. `agrishield-api` (Node API serving frontend pages)

### Steps

1. Push this repo to GitHub.
2. In Render, create a new Blueprint and select the repo.
3. Render reads `render.yaml` and creates both services.
4. Open the URL of `agrishield-api` after deploy completes.

### Important Notes

- Current blueprint uses `plan: free` for quick launch.
- Free instances can sleep and filesystem is not persistent.
- To persist SQLite data, upgrade `agrishield-api` to a paid plan and attach a persistent disk, then set:

```env
DATABASE_URL=/var/data/agrishield.sqlite
```

## Environment Variables (API)

- `PORT` default `8000`
- `JWT_SECRET` required in production
- `DATABASE_URL` default `./data/agrishield.sqlite`
- `PYTHON_SERVICE_URL` optional full URL (e.g. `https://...`)
- `PYTHON_SERVICE_HOSTPORT` optional host:port (used by Render service discovery)

If both Python vars are missing, API falls back to `http://localhost:8001`.
