# AgriShield 🌱

Full-stack AgriTech platform for monitoring plant health.

## Dashboard Preview

![dashboard](screenshots/dashboard.png)
# AgriShield (AgriTech & Environmental Protection)

Full-stack hackathon-friendly platform:
- Frontend: HTML + CSS + Vanilla JS
- API Gateway/Auth: Node + Express + TypeScript + SQLite
- Compute service: Python FastAPI (rule-based scoring)

Demo flow: **Login → Select Field → Refresh → See health + metrics + recommendation**

---

## 1) Run instructions (local)

### A) Python compute service
```bash
cd backend-py
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
## Optional: Run with Docker Compose

From `project/`:
```bash
docker compose up --build
