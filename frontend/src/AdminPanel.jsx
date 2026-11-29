
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  RefreshCw,
  ClipboardList,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
} from "lucide-react";
import "./AdminPanel.css";

const API = "http://https://echobridge-z5yd.onrender.com";

function nextStatus(status) {
  if (status === "Submitted") return "Assigned";
  if (status === "Acknowledged") return "In Progress";
  if (status === "Assigned") return "In Progress";
  if (status === "In Progress") return "Resolved";
  return null;
}

export default function AdminPanel({ onBack }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  async function loadComplaints() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API}/api/complaints`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Unable to load complaints");
      }

      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message || "Backend connection failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, []);

  async function updateStatus(ticketId, status) {
    setBusyId(ticketId);
    setError("");

    try {
      const res = await fetch(
        `${API}/api/complaints/${encodeURIComponent(ticketId)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            note: `Admin updated complaint to ${status}`,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Status update failed");
      }

      await loadComplaints();
    } catch (err) {
      setError(err.message || "Unable to update status");
    } finally {
      setBusyId(null);
    }
  }

  const filtered = complaints.filter((c) => {
    const matchesFilter = filter === "All" || c.status === filter;

    const query = search.toLowerCase();
    const matchesSearch =
      (c.ticket_id || "").toLowerCase().includes(query) ||
      (c.description || "").toLowerCase().includes(query) ||
      (c.location || "").toLowerCase().includes(query) ||
      (c.department || "").toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const pending = complaints.filter(
    (c) => c.status === "Submitted"
  ).length;

  const active = complaints.filter(
    (c) => c.status === "Assigned" || c.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;

  return (
    <div className="admin-page">
      <div className="admin-container">
        <button className="admin-back" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to EchoBridge
        </button>

        <div className="admin-header">
          <div>
            <span className="admin-eyebrow">ECHOBRIDGE OPERATIONS</span>
            <h1>Complaint Management</h1>
            <p>Monitor reports and manage the complaint lifecycle.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={loadComplaints}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && <div className="admin-error">{error}</div>}

        {/* Summary */}
        <div className="admin-stats">
          <div className="admin-stat">
            <span>Total complaints</span>
            <strong>{complaints.length}</strong>
            <ClipboardList size={20} />
          </div>

          <div className="admin-stat pending">
            <span>Submitted</span>
            <strong>{pending}</strong>
            <Clock size={20} />
          </div>

          <div className="admin-stat active">
            <span>Active</span>
            <strong>{active}</strong>
            <AlertTriangle size={20} />
          </div>

          <div className="admin-stat resolved">
            <span>Resolved</span>
            <strong>{resolved}</strong>
            <CheckCircle2 size={20} />
          </div>
        </div>

        {/* Search and filters */}
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, issue, location..."
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Complaint list */}
        <div className="admin-list-heading">
          <h2>All Complaints</h2>
          <span>{filtered.length} records</span>
        </div>

        {loading ? (
          <div className="admin-empty">Loading complaints...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            No complaints found for this filter.
          </div>
        ) : (
          <div className="admin-complaints">
            {filtered.map((c) => {
              const next = nextStatus(c.status);

              return (
                <article className="admin-complaint" key={c.ticket_id}>
                  <div className="admin-card-top">
                    <span className="admin-ticket">
                      {c.ticket_id}
                    </span>

                    <span
                      className={`admin-status ${(
                        c.status || ""
                      ).toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <h3>{c.description}</h3>

                  <div className="admin-meta">
                    <span>
                      <MapPin size={15} />
                      {c.location || "Location unavailable"}
                    </span>

                    <span>
                      {c.department || "Department not assigned"}
                    </span>

                    <span className="admin-urgency">
                      {c.urgency || "Normal"} priority
                    </span>
                  </div>

                  <div className="admin-card-bottom">
                    <span className="admin-date">
                      {c.created_at
                        ? new Date(c.created_at).toLocaleDateString("en-IN")
                        : "Date unavailable"}
                    </span>

                    {next ? (
                      <button
                        className="admin-action"
                        onClick={() => updateStatus(c.ticket_id, next)}
                        disabled={busyId === c.ticket_id}
                      >
                        {busyId === c.ticket_id
                          ? "Updating..."
                          : `Move to ${next}`}
                      </button>
                    ) : (
                      <span className="admin-done">
                        <CheckCircle2 size={16} />
                        Completed
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
