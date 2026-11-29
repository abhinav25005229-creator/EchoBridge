
from datetime import datetime
from database import get_connection

LEVEL_1_HOURS = 48
LEVEL_2_HOURS = 72


def init_escalation_system():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS complaint_escalations (
            ticket_id TEXT PRIMARY KEY,
            level INTEGER DEFAULT 0,
            last_escalated_at TEXT,
            updated_at TEXT NOT NULL
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS escalation_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT NOT NULL,
            level INTEGER NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


def parse_created_at(value):
    dt = datetime.fromisoformat(value)

    if dt.tzinfo is None:
        dt = dt.astimezone()

    return dt


def run_escalation_check():
    conn = get_connection()

    complaints = conn.execute("""
        SELECT ticket_id, category, location, status, created_at, urgency
        FROM complaints
        WHERE status != 'Resolved'
    """).fetchall()

    now = datetime.now().astimezone()
    newly_escalated = []

    for complaint in complaints:
        ticket_id = complaint["ticket_id"]

        created_at = parse_created_at(complaint["created_at"])
        age_hours = (now - created_at).total_seconds() / 3600

        target_level = 0

        if age_hours >= LEVEL_2_HOURS:
            target_level = 2
        elif age_hours >= LEVEL_1_HOURS:
            target_level = 1

        if target_level == 0:
            continue

        existing = conn.execute("""
            SELECT level FROM complaint_escalations
            WHERE ticket_id = ?
        """, (ticket_id,)).fetchone()

        current_level = existing["level"] if existing else 0

        if target_level <= current_level:
            continue

        for level in range(current_level + 1, target_level + 1):
            escalated_at = now.isoformat(timespec="seconds")

            if level == 1:
                message = "Complaint escalated to Level 1 due to 48-hour delay."
            else:
                message = "Complaint escalated to Level 2 due to 72-hour delay."

            conn.execute("""
                INSERT INTO escalation_history
                (ticket_id, level, message, created_at)
                VALUES (?, ?, ?, ?)
            """, (ticket_id, level, message, escalated_at))

            newly_escalated.append({
                "ticket_id": ticket_id,
                "level": level,
                "message": message,
                "age_hours": round(age_hours, 2)
            })

        conn.execute("""
            INSERT INTO complaint_escalations
            (ticket_id, level, last_escalated_at, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(ticket_id) DO UPDATE SET
                level = excluded.level,
                last_escalated_at = excluded.last_escalated_at,
                updated_at = excluded.updated_at
        """, (
            ticket_id,
            target_level,
            now.isoformat(timespec="seconds"),
            now.isoformat(timespec="seconds")
        ))

    conn.commit()
    conn.close()

    return {
        "checked": len(complaints),
        "new_escalations": newly_escalated,
        "new_escalation_count": len(newly_escalated)
    }


def get_escalation_dashboard():
    conn = get_connection()

    rows = conn.execute("""
        SELECT
            c.ticket_id,
            c.description,
            c.category,
            c.department,
            c.location,
            c.urgency,
            c.status,
            c.created_at,
            COALESCE(e.level, 0) AS escalation_level,
            e.last_escalated_at
        FROM complaints c
        LEFT JOIN complaint_escalations e
            ON c.ticket_id = e.ticket_id
        ORDER BY
            COALESCE(e.level, 0) DESC,
            c.created_at ASC
    """).fetchall()

    conn.close()

    now = datetime.now().astimezone()
    results = []

    for row in rows:
        item = dict(row)

        created_at = parse_created_at(item["created_at"])
        age_hours = (now - created_at).total_seconds() / 3600

        item["age_hours"] = round(age_hours, 2)
        item["overdue"] = (
            age_hours >= LEVEL_1_HOURS
            and item["status"] != "Resolved"
        )

        if item["status"] == "Resolved":
            item["escalation_label"] = "Resolved"
        elif item["escalation_level"] == 2:
            item["escalation_label"] = "Level 2 - Critical"
        elif item["escalation_level"] == 1:
            item["escalation_label"] = "Level 1 - Overdue"
        else:
            item["escalation_label"] = "Normal"

        results.append(item)

    return {
        "total_complaints": len(results),
        "overdue_count": sum(1 for r in results if r["overdue"]),
        "level_1_count": sum(1 for r in results if r["escalation_level"] == 1),
        "level_2_count": sum(1 for r in results if r["escalation_level"] == 2),
        "complaints": results
    }


def get_escalation_history(ticket_id):
    conn = get_connection()

    rows = conn.execute("""
        SELECT * FROM escalation_history
        WHERE ticket_id = ?
        ORDER BY id ASC
    """, (ticket_id.upper(),)).fetchall()

    conn.close()

    return [dict(row) for row in rows]
