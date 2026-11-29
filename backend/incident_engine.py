
import sqlite3
import re
import uuid
from datetime import datetime

from db_config import DB_PATH




def connect():
    return sqlite3.connect(str(DB_PATH))


def normalize_location(location):
    location = location or ""
    location = location.lower().strip()
    location = re.sub(r"[^\w\s]", " ", location)
    location = re.sub(r"\s+", " ", location)
    return location


def normalize_category(category):
    return (category or "").strip().lower()


def init_incident_system():
    conn = connect()
    cursor = conn.cursor()

    # Shared incidents table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS shared_incidents (
            incident_id TEXT PRIMARY KEY,
            category TEXT NOT NULL,
            normalized_location TEXT NOT NULL,
            location TEXT NOT NULL,
            description TEXT,
            status TEXT NOT NULL DEFAULT 'Submitted',
            report_count INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )
    """)

    # Safely add incident_id to existing complaints table
    columns = [
        row[1] for row in cursor.execute(
            "PRAGMA table_info(complaints)"
        ).fetchall()
    ]

    if "incident_id" not in columns:
        cursor.execute(
            "ALTER TABLE complaints ADD COLUMN incident_id TEXT"
        )

    conn.commit()
    conn.close()


def get_complaint(ticket_id):
    conn = connect()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    columns = [
        row[1] for row in cursor.execute(
            "PRAGMA table_info(complaints)"
        ).fetchall()
    ]

    if "ticket_id" not in columns:
        conn.close()
        raise ValueError("ticket_id column not found in complaints table")

    cursor.execute(
        "SELECT * FROM complaints WHERE ticket_id = ?",
        (ticket_id,)
    )
    complaint = cursor.fetchone()
    conn.close()

    return dict(complaint) if complaint else None



def link_complaint_to_incident(ticket_id):
    complaint = get_complaint(ticket_id)

    if not complaint:
        return {
            "success": False,
            "message": "Complaint ticket not found"
        }

    category = complaint.get("category", "")
    location = complaint.get("location", "")
    description = complaint.get("description", "")

    normalized_cat = normalize_category(category)
    normalized_loc = normalize_location(location)

    if not normalized_cat or not normalized_loc:
        return {
            "success": False,
            "message": "Category and location are required"
        }

    conn = connect()
    cursor = conn.cursor()

    # Check if this ticket is already linked
    columns = [
        row[1] for row in cursor.execute(
            "PRAGMA table_info(complaints)"
        ).fetchall()
    ]

    if "incident_id" not in columns:
        conn.close()
        return {"success": False, "message": "Incident column missing"}

    cursor.execute(
        "SELECT incident_id FROM complaints WHERE ticket_id = ?",
        (ticket_id,)
    )
    current_link = cursor.fetchone()

    if current_link and current_link[0]:
        incident_id = current_link[0]

        cursor.execute("""
            SELECT report_count, status
            FROM shared_incidents
            WHERE incident_id = ?
        """, (incident_id,))

        existing_incident = cursor.fetchone()
        conn.close()

        if existing_incident:
            return {
                "success": True,
                "type": "already_linked",
                "incident_id": incident_id,
                "report_count": existing_incident[0],
                "status": existing_incident[1],
                "message": "This ticket was already linked."
            }

    # Search for an active incident at the same location
    cursor.execute("""
        SELECT incident_id
        FROM shared_incidents
        WHERE category = ?
          AND normalized_location = ?
          AND status != 'Resolved'
        LIMIT 1
    """, (normalized_cat, normalized_loc))

    existing = cursor.fetchone()

    if existing:
        incident_id = existing[0]

        cursor.execute("""
            UPDATE shared_incidents
            SET report_count = report_count + 1
            WHERE incident_id = ?
        """, (incident_id,))

        result_type = "duplicate"

    else:
        incident_id = "INC-" + uuid.uuid4().hex[:8].upper()

        cursor.execute("""
            INSERT INTO shared_incidents (
                incident_id, category, normalized_location,
                location, description, status, report_count, created_at
            )
            VALUES (?, ?, ?, ?, ?, 'Submitted', 1, ?)
        """, (
            incident_id,
            normalized_cat,
            normalized_loc,
            location.strip(),
            description,
            datetime.now().isoformat()
        ))

        result_type = "new_incident"

    cursor.execute("""
        UPDATE complaints
        SET incident_id = ?
        WHERE ticket_id = ?
    """, (incident_id, ticket_id))

    cursor.execute("""
        SELECT report_count, status
        FROM shared_incidents
        WHERE incident_id = ?
    """, (incident_id,))

    count, status = cursor.fetchone()

    conn.commit()
    conn.close()

    return {
        "success": True,
        "type": result_type,
        "incident_id": incident_id,
        "report_count": count,
        "status": status,
        "message": (
            "Linked to existing shared incident"
            if result_type == "duplicate"
            else "New shared incident created"
        )
    }



def get_all_incidents():
    conn = connect()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT *
        FROM shared_incidents
        ORDER BY created_at DESC
    """)

    incidents = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return incidents


def get_incident_details(incident_id):
    conn = connect()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT *
        FROM shared_incidents
        WHERE incident_id = ?
    """, (incident_id,))

    incident = cursor.fetchone()

    if not incident:
        conn.close()
        return None

    cursor.execute("""
        SELECT *
        FROM complaints
        WHERE incident_id = ?
    """, (incident_id,))

    reports = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return {
        "incident": dict(incident),
        "reports": reports
    }
