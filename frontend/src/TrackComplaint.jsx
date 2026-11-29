
import { useState } from "react";
import {
  Search,
  Ticket,
  Clock,
  CheckCircle2,
  Circle,
  MapPin,
  Building2,
  AlertTriangle,
  ArrowLeft,
  FileText,
} from "lucide-react";
import "./TrackComplaint.css";

const API_BASE = "https://echobridge-z5yd.onrender.com";

const statusSteps = [
  "Submitted",
  "Assigned",
  "In Progress",
  "Resolved",
];

function normalizeStatus(status = "") {
  const s = status.toLowerCase();

  if (s.includes("resolve") || s.includes("complete") || s.includes("closed"))
    return "Resolved";
  if (s.includes("progress") || s.includes("working"))
    return "In Progress";
 if (s.includes("assign") || s.includes("acknowledge"))
  return "Assigned";

  return "Submitted";
}

function formatDate(dateString) {
  if (!dateString) return "Date unavailable";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function TrackComplaint({ onBack }) {
  const [ticketId, setTicketId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function trackTicket(e) {
    e.preventDefault();

    const id = ticketId.trim().toUpperCase();

    if (!id) {
      setError("Please enter your Ticket ID.");
      return;
    }

    setLoading(true);
    setError("");
    setComplaint(null);
    setHistory([]);

    try {
      const response = await fetch(
        `${API_BASE}/api/complaints/${encodeURIComponent(id)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Ticket not found.");
      }

      setComplaint(data.complaint);
      setHistory(data.history || []);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Server se connect nahi ho pa raha. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  const currentStatus = normalizeStatus(complaint?.status);
  const currentIndex = statusSteps.indexOf(currentStatus);

  return (
    <div className="track-page">
      <div className="track-container">

        {/* Back Button */}
        <button
          type="button"
          className="track-back"
          onClick={onBack}
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>

        {/* Page Heading */}
        <div className="track-heading">
          <div className="track-icon">
            <Ticket size={27} />
          </div>

          <h1>Track Your Complaint</h1>

          <p>
            Enter your complaint ticket number to check its current
            status and updates.
          </p>
        </div>

        {/* Search Form */}
        <form className="track-search" onSubmit={trackTicket}>
          <div className="track-search-field">
            <label htmlFor="ticketInput">
              Complaint Ticket ID
            </label>

            <div className="track-input-wrap">
              <Ticket size={19} />

              <input
                id="ticketInput"
                type="text"
                placeholder="e.g. EB-F8697FEF"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="track-search-btn"
            disabled={loading}
          >
            <Search size={18} />
            {loading ? "Searching..." : "Track Complaint"}
          </button>
        </form>

        {/* Error Message */}
        {error && (
          <div className="track-error">
            <AlertTriangle size={19} />
            <span>{error}</span>
          </div>
        )}

        {/* Ticket Result */}
        {complaint && (
          <div className="track-result">

            {/* Ticket Header */}
            <div className="track-result-header">
              <div className="track-ticket-heading">
                <span className="track-label">TICKET NUMBER</span>
                <h2>{complaint.ticket_id}</h2>
              </div>

              <span
                className={`track-status-badge ${currentStatus
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                <span className="status-dot" />
                {complaint.status}
              </span>
            </div>

            {/* Complaint Description */}
            <div className="track-description">
              <div className="track-description-icon">
                <FileText size={20} />
              </div>

              <div className="track-description-content">
                <span className="track-label">COMPLAINT DETAILS</span>
                <p>{complaint.description}</p>
              </div>
            </div>

            {/* Information Cards */}
            <div className="track-info-grid">

              <div className="track-info-card">
                <div className="track-info-icon">
                  <Building2 size={20} />
                </div>

                <span className="track-label">Department</span>
                <strong>{complaint.department || "Not assigned"}</strong>
              </div>

              <div className="track-info-card">
                <div className="track-info-icon">
                  <MapPin size={20} />
                </div>

                <span className="track-label">Location</span>
                <strong>{complaint.location || "Not provided"}</strong>
              </div>

              <div className="track-info-card">
                <div className="track-info-icon">
                  <AlertTriangle size={20} />
                </div>

                <span className="track-label">Urgency</span>
                <strong>{complaint.urgency || "Not specified"}</strong>
              </div>

              <div className="track-info-card">
                <div className="track-info-icon">
                  <Clock size={20} />
                </div>

                <span className="track-label">Submitted on</span>
                <strong>{formatDate(complaint.created_at)}</strong>
              </div>
            </div>

            {/* Progress Tracker */}
            <div className="track-progress-section">
              <div className="track-section-heading">
                <h3>Complaint Progress</h3>
                <span>
                  Step {currentIndex + 1} of {statusSteps.length}
                </span>
              </div>

              <div className="track-steps">
                {statusSteps.map((step, index) => {
                  const completed = index < currentIndex;
                  const active = index === currentIndex;

                  return (
                    <div
                      key={step}
                      className={`track-step ${
                        completed ? "completed" : ""
                      } ${active ? "active" : ""}`}
                    >
                      <div className="track-step-icon">
                        {completed || active ? (
                          <CheckCircle2 size={22} />
                        ) : (
                          <Circle size={22} />
                        )}
                      </div>

                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Status History */}
            <div className="track-history-section">
              <div className="track-section-heading">
                <h3>Status History</h3>
                <span>{history.length} updates</span>
              </div>

              {history.length === 0 ? (
                <p className="track-no-history">
                  No status updates available yet.
                </p>
              ) : (
                <div className="track-history-list">
                  {[...history].reverse().map((item, index) => (
                    <div
                      className="track-history-item"
                      key={item.id || index}
                    >
                      <div className="track-history-marker">
                        <CheckCircle2 size={17} />
                      </div>

                      <div className="track-history-content">
                        <strong>{item.new_status}</strong>
                        <p>{item.note || "Status updated"}</p>
                        <time>
                          {formatDate(item.updated_at)}
                        </time>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
