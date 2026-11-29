
import { useEffect, useState } from "react";
import {
  Users,
  MapPin,
  AlertTriangle,
  Clock,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import CivicMap from "./CivicMap";

const API = "https://echobridge-z5yd.onrender.com";

export default function CivicDashboard({ onBack }) {
  const [complaints, setComplaints] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [complaintRes, incidentRes, escalationRes] =
        await Promise.all([
          fetch(`${API}/api/complaints`),
          fetch(`${API}/api/incidents`),
          fetch(`${API}/api/escalations`),
        ]);

      if (!complaintRes.ok) throw new Error("Complaints API failed");
      if (!incidentRes.ok) throw new Error("Incidents API failed");
      if (!escalationRes.ok) throw new Error("Escalations API failed");

      const complaintData = await complaintRes.json();
      const incidentData = await incidentRes.json();
      const escalationData = await escalationRes.json();

      setComplaints(
        Array.isArray(complaintData)
          ? complaintData
          : complaintData.complaints || []
      );

      setIncidents(
        Array.isArray(incidentData)
          ? incidentData
          : incidentData.incidents || []
      );

      setEscalations(
        Array.isArray(escalationData)
          ? escalationData
          : escalationData.escalations || []
      );
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Dashboard data load nahi ho saka. Backend check karein.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const resolved = complaints.filter(
    (c) => String(c.status || "").toLowerCase() === "resolved"
  ).length;

  const active = complaints.length - resolved;

  const statCards = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: Users,
      color: "#2563eb",
      bg: "#eff6ff",
    },
    {
      title: "Active Complaints",
      value: active,
      icon: Clock,
      color: "#d97706",
      bg: "#fffbeb",
    },
    {
      title: "Resolved",
      value: resolved,
      icon: MapPin,
      color: "#16a34a",
      bg: "#f0fdf4",
    },
    {
      title: "Escalations",
      value: escalations.length,
      icon: AlertTriangle,
      color: "#dc2626",
      bg: "#fef2f2",
    },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          {onBack && (
            <button onClick={onBack} style={styles.backButton}>
              <ArrowLeft size={18} /> Back
            </button>
          )}

          <h1 style={styles.title}>Community Dashboard</h1>
          <p style={styles.subtitle}>
            See what is happening in your community.
          </p>
        </div>

        <button onClick={loadDashboard} style={styles.refreshButton}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={styles.message}>Loading community data...</div>
      ) : error ? (
        <div style={styles.error}>
          {error}
          <button onClick={loadDashboard} style={styles.retryButton}>
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div style={styles.statsGrid}>
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div key={card.title} style={styles.statCard}>
                  <div
                    style={{
                      ...styles.iconBox,
                      background: card.bg,
                      color: card.color,
                    }}
                  >
                    <Icon size={22} />
                  </div>

                  <div style={styles.statValue}>{card.value}</div>
                  <div style={styles.statTitle}>{card.title}</div>
                </div>
              );
            })}
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Community Complaint Map</h2>
            <p style={styles.sectionDescription}>
              Complaints with location pins appear on the map.
            </p>
            <CivicMap complaints={complaints} />
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Recent Complaints</h2>

            {complaints.length === 0 ? (
              <div style={styles.empty}>
                No complaints reported yet.
              </div>
            ) : (
              <div style={styles.complaintList}>
                {complaints.slice(0, 10).map((c, index) => (
                  <div
                    key={c.ticket_id || index}
                    style={styles.complaintCard}
                  >
                    <div style={styles.complaintTop}>
                      <strong>{c.category || "General Complaint"}</strong>
                      <span style={styles.status}>{c.status || "Submitted"}</span>
                    </div>

                    <p style={styles.description}>
                      {c.description || "No description available"}
                    </p>

                    <div style={styles.meta}>
                      <span>📍 {c.location || "Location unavailable"}</span>
                      <span>🎫 {c.ticket_id || "N/A"}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Community Incidents</h2>
            <p style={styles.sectionDescription}>
              Similar complaints grouped into shared incidents: {incidents.length}
            </p>

            {incidents.length === 0 ? (
              <div style={styles.empty}>No grouped incidents available.</div>
            ) : (
              <div style={styles.incidentGrid}>
                {incidents.slice(0, 6).map((incident, index) => (
                  <div
                    key={incident.incident_id || incident.id || index}
                    style={styles.incidentCard}
                  >
                    <strong>
                      {incident.category || incident.title || "Community Incident"}
                    </strong>
                    <p>
                      {incident.location || incident.description || "Location details unavailable"}
                    </p>
                    <span style={styles.incidentBadge}>
                      {incident.complaint_count ??
                        incident.count ??
                        incident.total_complaints ??
                        1}{" "}
                      reports
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: "24px",
    maxWidth: "1200px",
    margin: "0 auto",
    color: "#172033",
    fontFamily: "inherit",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "24px",
  },
  backButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    marginBottom: "10px",
    color: "#64748b",
  },
  title: {
    fontSize: "28px",
    fontWeight: "800",
    margin: "0",
  },
  subtitle: {
    color: "#64748b",
    marginTop: "8px",
  },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "11px 16px",
    borderRadius: "10px",
    cursor: "pointer",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "16px",
    marginBottom: "28px",
  },
  statCard: {
    background: "white",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid #e5e7eb",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
  },
  iconBox: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px",
  },
  statValue: {
    fontSize: "28px",
    fontWeight: "800",
  },
  statTitle: {
    color: "#64748b",
    fontSize: "14px",
    marginTop: "5px",
  },
  section: {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "24px",
  },
  sectionTitle: {
    fontSize: "20px",
    margin: "0 0 8px",
    fontWeight: "750",
  },
  sectionDescription: {
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "16px",
  },
  complaintList: {
    display: "grid",
    gap: "12px",
  },
  complaintCard: {
    border: "1px solid #e5e7eb",
    padding: "16px",
    borderRadius: "12px",
  },
  complaintTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
  },
  status: {
    background: "#eff6ff",
    color: "#2563eb",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
  },
  description: {
    margin: "12px 0",
    lineHeight: "1.5",
  },
  meta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    fontSize: "12px",
    color: "#64748b",
  },
  incidentGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  incidentCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "16px",
  },
  incidentBadge: {
    display: "inline-block",
    background: "#f1f5f9",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    marginTop: "8px",
  },
  empty: {
    padding: "20px",
    background: "#f8fafc",
    borderRadius: "12px",
    color: "#64748b",
    textAlign: "center",
  },
  message: {
    padding: "40px",
    textAlign: "center",
    color: "#64748b",
  },
  error: {
    padding: "20px",
    background: "#fef2f2",
    color: "#b91c1c",
    borderRadius: "12px",
  },
  retryButton: {
    display: "block",
    marginTop: "12px",
    padding: "8px 14px",
    cursor: "pointer",
  },
};
