# EchoBridge 🌉
### AI-Powered Civic Complaint & Incident Management Platform

EchoBridge is a civic issue reporting platform that helps citizens report local problems, track complaint progress, and identify recurring issues through shared incident grouping.

## Features

- **AI Complaint Understanding** — Converts Hindi, Hinglish, and English complaints into structured reports.
- **Smart Complaint Classification** — Suggests category, department, urgency, and location.
- **Voice-Based Reporting** — Supports voice input for easier complaint submission.
- **Location-Based Reporting** — Allows citizens to report issues using map-based location selection.
- **Complaint Tracking** — Track complaints using unique ticket IDs.
- **Status Timeline** — View complaint status changes and history.
- **Duplicate Incident Detection** — Groups reports with matching categories and locations into shared incidents.
- **Incident Report Aggregation** — Counts how many citizens reported the same issue.
- **Admin Dashboard** — Manage complaints and update their status.
- **Escalation Engine** — Tracks overdue complaints and escalation levels.

## Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- Leaflet / OpenStreetMap

**Backend**
- Python
- FastAPI
- REST APIs

**Database**
- SQLite

**AI**
- AI-powered natural language complaint understanding

## How It Works

1. A citizen submits a complaint using text or voice.
2. AI extracts structured complaint information.
3. The complaint is stored and a unique ticket ID is generated.
4. The system checks whether a similar active incident exists.
5. Matching complaints are linked to a shared incident.
6. Authorities can update complaint statuses.
7. Citizens can track progress through their ticket ID.
8. The escalation engine monitors complaint aging.

## Complaint Workflow

`Submitted → Assigned → In Progress → Resolved`

## Incident Grouping

EchoBridge groups complaints using matching issue categories and normalized locations.

Example:

- 4 citizens report a streetlight issue.
- Category: Streetlight
- Location: Sector 62

Instead of creating four separate incidents, the platform groups them into one shared incident with four linked reports.

## Escalation Rules

| Level | Trigger |
|---|---|
| Level 1 | Complaint pending for 48 hours |
| Level 2 | Complaint pending for 72 hours |

Resolved complaints are excluded from escalation.

## Run Locally

### Backend

```powershell
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/complaints` | Submit complaint |
| GET | `/api/complaints` | List complaints |
| GET | `/api/complaints/{ticket_id}` | Track complaint |
| PATCH | `/api/complaints/{ticket_id}/status` | Update status |
| GET | `/api/complaints/{ticket_id}/history` | Complaint timeline |
| POST | `/api/understand` | AI complaint understanding |
| GET | `/api/incidents` | List shared incidents |
| GET | `/api/incidents/{incident_id}` | Incident details |
| POST | `/api/incidents/link/{ticket_id}` | Link complaint to incident |
| GET | `/api/escalations` | Escalation dashboard |
| POST | `/api/escalations/run` | Trigger escalation check |

## Vision

To make civic complaint reporting more transparent, accessible, and data-driven by helping authorities identify repeated problems and prioritize community needs.

---

**Built with the goal of making every citizen report count.**