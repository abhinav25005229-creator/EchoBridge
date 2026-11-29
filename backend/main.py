
from fastapi import FastAPI, HTTPException
import os
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime
import asyncio
import uuid

from ai_engine import understand_complaint

from incident_engine import (
    init_incident_system,
    link_complaint_to_incident,
    get_all_incidents,
    get_incident_details
)

from escalation_engine import (
    init_escalation_system,
    run_escalation_check,
    get_escalation_dashboard,
    get_escalation_history
)

from database import (
    init_db,
    create_complaint,
    get_all_complaints,
    get_complaint_by_ticket,
    update_complaint_status,
    get_complaint_history
)


app = FastAPI(
    title="EchoBridge API",
    description="Voice-first civic issue reporting platform",
    version="1.0.0"
)

# =========================
# CORS CONFIGURATION
# =========================

frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# BACKGROUND ESCALATION
# =========================

escalation_task = None


async def escalation_background_worker():
    while True:
        try:
            result = run_escalation_check()

            if result["new_escalation_count"] > 0:
                print("[EchoBridge] New escalations:", result["new_escalations"])

        except Exception as e:
            print("[EchoBridge] Escalation worker error:", e)

        await asyncio.sleep(60)


@app.on_event("startup")
async def startup():
    global escalation_task

    init_db()
    init_incident_system()
    init_escalation_system()

    escalation_task = asyncio.create_task(
        escalation_background_worker()
    )

    print("[EchoBridge] All database systems initialized")


@app.on_event("shutdown")
async def shutdown():
    global escalation_task

    if escalation_task:
        escalation_task.cancel()


# =========================
# MODELS
# =========================

class ComplaintCreate(BaseModel):
    description: str = Field(min_length=3)
    category: str
    department: str
    urgency: str = "Medium"
    location: str = ""
    latitude: float | None = None
    longitude: float | None = None


class StatusUpdate(BaseModel):
    status: str
    note: str = ""


class UnderstandRequest(BaseModel):
    text: str = Field(min_length=3, max_length=2000)


# =========================
# BASIC
# =========================

@app.get("/")
def home():
    return {
        "app": "EchoBridge",
        "message": "Backend is running",
        "status": "healthy"
    }


@app.get("/health")
def health():
    return {"status": "ok"}


# =========================
# COMPLAINTS
# =========================
@app.post("/api/complaints")
def submit_complaint(complaint: ComplaintCreate):

    ticket_id = "EB-" + uuid.uuid4().hex[:8].upper()

    data = {
        "ticket_id": ticket_id,
        "description": complaint.description,
        "category": complaint.category,
        "department": complaint.department,
        "urgency": complaint.urgency,
        "location": complaint.location,
        "latitude": complaint.latitude,
        "longitude": complaint.longitude,
        "status": "Submitted",
        "created_at": datetime.now().astimezone().isoformat()
    }

    try:
        # Step 1: Save complaint first
        saved = create_complaint(data)

        # Step 2: Automatically link to shared incident
        incident_result = None

        try:
            incident_result = link_complaint_to_incident(ticket_id)

        except Exception as incident_error:
            print(
                f"[EchoBridge] Incident linking failed for "
                f"{ticket_id}: {incident_error}"
            )

        # Step 3: Return complaint + incident information
        return {
            "success": True,
            "message": "Complaint successfully saved",
            "complaint": saved,
            "incident": incident_result,
            "latitude": data["latitude"],
            "longitude": data["longitude"]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to save complaint: {str(e)}"
        )
@app.get("/api/complaints")
def list_complaints():
    complaints = get_all_complaints()

    return {
        "success": True,
        "total": len(complaints),
        "complaints": complaints
    }


@app.get("/api/complaints/{ticket_id}")
def track_complaint(ticket_id: str):

    complaint = get_complaint_by_ticket(ticket_id)

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    return {
        "success": True,
        "complaint": complaint,
        "history": get_complaint_history(ticket_id)
    }


# =========================
# COMPLAINT STATUS
# =========================

ALLOWED_TRANSITIONS = {
    "Submitted": ["Acknowledged", "Assigned"],
    "Acknowledged": ["Assigned", "In Progress"],
    "Assigned": ["In Progress"],
    "In Progress": ["Resolved"],
    "Resolved": []
}


@app.patch("/api/complaints/{ticket_id}/status")
def change_status(ticket_id: str, update: StatusUpdate):

    complaint = get_complaint_by_ticket(ticket_id)

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    current_status = complaint["status"]
    new_status = update.status

    if new_status not in ALLOWED_TRANSITIONS.get(current_status, []):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid transition: {current_status} -> {new_status}"
        )

    saved = update_complaint_status(
        ticket_id,
        new_status,
        update.note
    )

    return {
        "success": True,
        "message": "Complaint status updated",
        "complaint": saved
    }


@app.get("/api/complaints/{ticket_id}/history")
def complaint_timeline(ticket_id: str):

    complaint = get_complaint_by_ticket(ticket_id)

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    return {
        "success": True,
        "ticket_id": ticket_id.upper(),
        "history": get_complaint_history(ticket_id)
    }


# =========================
# AI UNDERSTANDING
# =========================

@app.post("/api/understand")
async def understand(request: UnderstandRequest):

    result = await understand_complaint(request.text)

    return {
        "success": True,
        "result": result
    }


# =========================
# SHARED INCIDENTS
# =========================

@app.post("/api/incidents/link/{ticket_id}")
def link_ticket_to_incident(ticket_id: str):

    try:
        result = link_complaint_to_incident(ticket_id)

        if not result["success"]:
            raise HTTPException(
                status_code=404,
                detail=result["message"]
            )

        return result

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@app.get("/api/incidents")
def list_incidents():
    return get_all_incidents()


@app.get("/api/incidents/{incident_id}")
def incident_details(incident_id: str):

    result = get_incident_details(incident_id)

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    return result


# =========================
# ESCALATION SYSTEM
# =========================

@app.post("/api/escalations/run")
def trigger_escalation_check():
    return run_escalation_check()


@app.get("/api/escalations")
def escalation_dashboard():
    return get_escalation_dashboard()


@app.get("/api/escalations/{ticket_id}/history")
def escalation_timeline(ticket_id: str):

    complaint = get_complaint_by_ticket(ticket_id)

    if not complaint:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    return {
        "success": True,
        "ticket_id": ticket_id.upper(),
        "history": get_escalation_history(ticket_id)
    }
