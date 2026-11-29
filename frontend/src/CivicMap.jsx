
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function CivicMap({ complaints = [] }) {
  const validComplaints = complaints.filter(
    (c) =>
      c.latitude != null &&
      c.longitude != null &&
      !isNaN(Number(c.latitude)) &&
      !isNaN(Number(c.longitude))
  );

  return (
    <div style={{ width: "100%", height: "350px", borderRadius: "14px", overflow: "hidden" }}>
      <MapContainer
        center={[28.6139, 77.2090]}
        zoom={11}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validComplaints.map((c, index) => (
          <Marker
            key={c.ticket_id || index}
            position={[Number(c.latitude), Number(c.longitude)]}
          >
            <Popup>
              <strong>{c.category || "Complaint"}</strong>
              <br />
              {c.description}
              <br />
              Status: {c.status}
              <br />
              Ticket: {c.ticket_id}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
