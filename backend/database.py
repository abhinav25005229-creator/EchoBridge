
import sqlite3
from pathlib import Path
from datetime import datetime

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "echobridge.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# =========================
# DATABASE INITIALIZATION
# =========================

def init_db():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT UNIQUE NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            department TEXT NOT NULL,
            urgency TEXT NOT NULL,
            location TEXT DEFAULT '',
            status TEXT DEFAULT 'Submitted',
            created_at TEXT NOT NULL,
            latitude REAL,
            longitude REAL
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS complaint_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT NOT NULL,
            old_status TEXT,
            new_status TEXT NOT NULL,
            note TEXT DEFAULT '',
            updated_at TEXT NOT NULL
        )
    """)

    # Safe migration for existing databases
    columns = [
        row["name"]
        for row in conn.execute(
            "PRAGMA table_info(complaints)"
        ).fetchall()
    ]

    if "latitude" not in columns:
        conn.execute(
            "ALTER TABLE complaints ADD COLUMN latitude REAL"
        )

    if "longitude" not in columns:
        conn.execute(
            "ALTER TABLE complaints ADD COLUMN longitude REAL"
        )

    conn.commit()
    conn.close()


# =========================
# CREATE COMPLAINT
# =========================

def create_complaint(data):
    conn = get_connection()

    conn.execute("""
        INSERT INTO complaints (
            ticket_id,
            description,
            category,
            department,
            urgency,
            location,
            status,
            created_at,
            latitude,
            longitude
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["ticket_id"],
        data["description"],
        data["category"],
        data["department"],
        data["urgency"],
        data.get("location", ""),
        data.get("status", "Submitted"),
        data["created_at"],
        data.get("latitude"),
        data.get("longitude")
    ))

    conn.execute("""
        INSERT INTO complaint_history (
            ticket_id,
            old_status,
            new_status,
            note,
            updated_at
        )
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["ticket_id"],
        None,
        "Submitted",
        "Complaint submitted by citizen",
        data["created_at"]
    ))

    conn.commit()

    saved = conn.execute("""
        SELECT * FROM complaints
        WHERE ticket_id = ?
    """, (data["ticket_id"],)).fetchone()

    conn.close()

    return dict(saved)


# =========================
# GET ALL COMPLAINTS
# =========================

def get_all_complaints():
    conn = get_connection()

    rows = conn.execute("""
        SELECT * FROM complaints
        ORDER BY id DESC
    """).fetchall()

    conn.close()

    return [dict(row) for row in rows]


# =========================
# GET COMPLAINT BY TICKET
# =========================

def get_complaint_by_ticket(ticket_id):
    conn = get_connection()

    row = conn.execute("""
        SELECT * FROM complaints
        WHERE ticket_id = ?
    """, (ticket_id.upper(),)).fetchone()

    conn.close()

    return dict(row) if row else None


# =========================
# UPDATE COMPLAINT STATUS
# =========================

def update_complaint_status(ticket_id, new_status, note):
    conn = get_connection()

    current = conn.execute("""
        SELECT status FROM complaints
        WHERE ticket_id = ?
    """, (ticket_id.upper(),)).fetchone()

    if not current:
        conn.close()
        return None

    old_status = current["status"]

    updated_at = datetime.now().astimezone().isoformat(
        timespec="seconds"
    )

    conn.execute("""
        UPDATE complaints
        SET status = ?
        WHERE ticket_id = ?
    """, (new_status, ticket_id.upper()))

    conn.execute("""
        INSERT INTO complaint_history (
            ticket_id,
            old_status,
            new_status,
            note,
            updated_at
        )
        VALUES (?, ?, ?, ?, ?)
    """, (
        ticket_id.upper(),
        old_status,
        new_status,
        note,
        updated_at
    ))

    conn.commit()

    result = conn.execute("""
        SELECT * FROM complaints
        WHERE ticket_id = ?
    """, (ticket_id.upper(),)).fetchone()

    conn.close()

    return dict(result)


# =========================
# COMPLAINT HISTORY
# =========================

def get_complaint_history(ticket_id):
    conn = get_connection()

    rows = conn.execute("""
        SELECT * FROM complaint_history
        WHERE ticket_id = ?
        ORDER BY id ASC
    """, (ticket_id.upper(),)).fetchall()

    conn.close()

    return [dict(row) for row in rows]
