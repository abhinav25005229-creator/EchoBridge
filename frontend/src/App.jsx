
import { useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import CivicDashboard from "./CivicDashboard";
import VoiceInput from "./VoiceInput";
import AdminPanel from "./AdminPanel";
import TrackComplaint from "./TrackComplaint";
import {
  ShieldAlert,
  Mic,
  MicOff,
  ArrowRight,
  MapPin,
  Globe,
  Users,
  CheckCircle2,
  Clock,
  Volume2,
  Lightbulb,
  Droplets,
  Trash2,
  ShieldCheck,
  Activity,
  Search,
  Menu,
  X,
  ChevronRight,
  Construction,
} from "lucide-react";
import "./index.css";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;


function extractComplaint(text) {
  const t = text.toLowerCase();

  let category = "Other civic issue";
  let department = "Municipal Services";
  let icon = "other";

  // Streetlight / electricity
  if (/street ?light|street ?lamp|light|bulb|electricity|bijli|बिजली|बत्ती|लाइट|रोशनी/.test(t)) {
    category = "Streetlight / Electricity";
    department = "Electrical Department";
    icon = "light";
  }

  // Garbage / sanitation
  else if (/garbage|trash|waste|rubbish|kachra|कचरा|गंदगी|सफाई/.test(t)) {
    category = "Garbage / Sanitation";
    department = "Sanitation Department";
    icon = "trash";
  }

  // Water
  else if (/water|leak|leakage|pipe|paani| पानी|पानी|नल|जल/.test(t)) {
    category = "Water issue";
    department = "Water Department";
    icon = "water";
  }

  // Road / potholes
  else if (/road|pothole|broken road|gaddha|गड्ढा|सड़क|रास्ता|road damage|blocked road/.test(t)) {
    category = "Road damage";
    department = "Roads Department";
    icon = "road";
  }

  // Priority
  const urgency =
    /urgent|emergency|danger|accident|unsafe|blocked|severe|immediately|खतरा|आपातकाल|तुरंत|बहुत गंभीर/.test(t)
      ? "High"
      : "Medium";

  return {
    description: text.trim(),
    category,
    department,
    icon,
    urgency,
    location: "",
  };
}


function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = "en-IN";
  window.speechSynthesis.speak(msg);
}

function Navbar({ onTrackClick, onAdminClick }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    ["Home", "#home"],
    ["How it works", "#how"],
    ["Community issues", "#issues"],
  ];

  const handleTrackClick = () => {
    setMenuOpen(false);
    onTrackClick?.();
  };

  return (
    <header className="navbar">
      {/* Logo */}
      <a className="logo" href="#home" onClick={() => setMenuOpen(false)}>
        <span className="logo-mark">
          <ShieldAlert size={23} />
        </span>

        <span className="logo-text">
          <strong>EchoBridge</strong>
          <small>VOICE TO RESOLUTION</small>
        </span>
      </a>

      {/* Navigation Links */}
      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        {links.map(([label, href]) => (
          <a
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </a>
        ))}

        {/* Track complaint inside mobile menu */}
        <button className="mobile-track-btn" onClick={handleTrackClick}>
          Track Complaint
        </button>
      </nav>

      {/* Right Side Actions */}
      <div className="nav-actions">
        <button
          type="button"
          className="nav-link"
          onClick={handleTrackClick}
        >
          Track Complaint
        </button>
        <button
  className="nav-link"
  onClick={onAdminClick}
>
  Admin Panel
</button>

        <span className="language">
          <Globe size={15} />
          English
        </span>

        <a
          href="#report"
          className="nav-report"
          onClick={() => setMenuOpen(false)}
        >
          Report issue <ArrowRight size={15} />
        </a>
      </div>

      {/* Mobile Menu Button */}
      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  );
}

function HeroIssueCard() {
  return (
    <div className="hero-visual">
      <div className="visual-orb orb-one" />
      <div className="visual-orb orb-two" />

      <div className="mini-map">
        <div className="map-road road-one" />
        <div className="map-road road-two" />
        <div className="map-road road-three" />
        <div className="map-block block-one" />
        <div className="map-block block-two" />
        <div className="map-block block-three" />
        <div className="map-block block-four" />
        <div className="map-pin">
          <MapPin size={21} />
        </div>
      </div>

      <div className="floating-issue">
        <div className="issue-top">
          <div className="issue-icon">
            <Lightbulb size={20} />
          </div>
          <div className="issue-info">
            <strong>Streetlight not working</strong>
            <span>Sector 62 · Community report</span>
          </div>
        </div>

        <div className="issue-bottom">
          <span className="community-count">
            <Users size={15} /> Community reported
          </span>
          <span className="status-pill">
            <span /> Tracking
          </span>
        </div>
      </div>

      <div className="floating-trust">
        <div className="trust-icon">
          <CheckCircle2 size={19} />
        </div>
        <div>
          <strong>Follow-up, not forgotten.</strong>
          <span>Every report deserves attention.</span>
        </div>
      </div>

      <div className="visual-caption">
        <span className="caption-dot" />
        Your community. Your voice.
      </div>
    </div>
  );
}

function ComplaintMapPicker({ complaint, setComplaint }) {
  function MapClickHandler() {
    useMapEvents({
      click(event) {
        setComplaint((prev) => ({
          ...prev,
          latitude: event.latlng.lat,
          longitude: event.latlng.lng,
        }));
      },
    });
    return null;
  }

  const hasCoordinates =
    typeof complaint.latitude === "number" &&
    typeof complaint.longitude === "number";
  const center = hasCoordinates
    ? [complaint.latitude, complaint.longitude]
    : [28.628, 77.369];

  return (
    <div className="complaint-map-picker" style={{ marginTop: "12px" }}>
      <p style={{ marginBottom: "8px" }}>Click on the map to pin the issue location.</p>
      <MapContainer
        key={`${center[0]}-${center[1]}`}
        center={center}
        zoom={hasCoordinates ? 16 : 13}
        style={{ height: "280px", width: "100%", borderRadius: "12px", zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler />
        {hasCoordinates && <Marker position={center} />}
      </MapContainer>
      {hasCoordinates && (
        <p style={{ marginTop: "8px", fontSize: "13px" }}>
          <strong>Pin selected:</strong> {complaint.latitude.toFixed(6)}, {complaint.longitude.toFixed(6)}
        </p>
      )}
    </div>
  );
}

function App() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [language, setLanguage] = useState("en-IN");
  const [error, setError] = useState("");
  const [trackId, setTrackId] = useState("");
  const [trackingResult, setTrackingResult] = useState(null);
  const recognitionRef = useRef(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showTrackPage, setShowTrackPage] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
const [incidentResult, setIncidentResult] = useState(null);

  const [trackingHistory, setTrackingHistory] = useState([]);

async function analyzeComplaint(text) {
  try {
    setError("");

    // Step 1: Local fallback analysis (always available)
    const t = text.toLowerCase();

    let category = "Other civic issue";
    let department = "Municipal Services";
    let icon = "other";
    let urgency = "Medium";

    // Electricity / dangerous wires / streetlights
    if (
      /electric|electricity|wire|wires|current|shock|street ?light|street ?lamp|bulb|bijli|बिजली|तार|करंट|बत्ती|लाइट|रोशनी/.test(t)
    ) {
      category = "Streetlight / Electricity";
      department = "Electrical Department";
      icon = "light";

      // Hanging wires and electric danger are high priority
      if (
        /hanging|hang|loose wire|danger|shock|unsafe|risk|hurt|injur|खतरा|लटक|करंट|चोट/.test(t)
      ) {
        urgency = "High";
      }
    }

    // Garbage / sanitation
    else if (
      /garbage|trash|waste|rubbish|kachra|कचरा|गंदगी|सफाई|नहीं उठाया|नहीं उठाने/.test(t)
    ) {
      category = "Garbage / Sanitation";
      department = "Sanitation Department";
      icon = "trash";
      urgency = "Medium";
    }

    // Water / leakage
    else if (
      /water|leak|leakage|pipe|pipeline|paani|पानी|पाइप|पाइपलाइन|जल|नल/.test(t)
    ) {
      category = "Water issue";
      department = "Water Department";
      icon = "water";
      urgency = "Medium";
    }

    // Road / potholes
    else if (
      /road|pothole|broken road|gaddha|गड्ढा|सड़क|रास्ता|road damage|blocked road/.test(t)
    ) {
      category = "Road damage";
      department = "Roads Department";
      icon = "road";
      urgency = "Medium";
    }

    // General emergency detection
    if (
      /urgent|emergency|accident|immediately|severe|life.?threat|आपातकाल|तुरंत|बहुत गंभीर/.test(t)
    ) {
      urgency = "High";
    }

    // Step 2: Extract location from complaint text
    let location = "";

    const sectorMatch = text.match(/sector\s*\d+|सेक्टर\s*\d+/i);

    if (sectorMatch) {
      location = sectorMatch[0];
    }

    // Step 3: Build fallback result
    const fallback = {
      description: text.trim(),
      category,
      department,
      icon,
      urgency,
      location,
      missing_information: location
        ? []
        : ["Area, street or landmark"],
      clarification_question: location
        ? ""
        : "Please tell us your area, street or nearby landmark.",
      confidence: 0.5,
      ai_mode: "fallback",
    };

    // Step 4: Try backend analysis
    const response = await fetch(
      "https://echobridge-z5yd.onrender.com/api/understand",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Analysis failed");
    }

    const result = data.result || {};

    // Step 5: Merge backend result with fallback
    setComplaint({
      description: result.description || fallback.description,
      category: result.category || fallback.category,
      department: result.department || fallback.department,
      icon: result.icon || fallback.icon,
      urgency: result.urgency || fallback.urgency,
      location: result.location || fallback.location,
      missing_information:
        result.missing_information || fallback.missing_information,
      clarification_question:
        result.clarification_question || fallback.clarification_question,
      confidence: result.confidence ?? fallback.confidence,
      ai_mode: result.ai_mode || fallback.ai_mode,
    });

  } catch (err) {
    // Step 6: If backend fails, use local analysis instead
    console.warn("Backend analysis failed. Using local analysis.");

    const t = text.toLowerCase();

    let category = "Other civic issue";
    let department = "Municipal Services";
    let icon = "other";
    let urgency = "Medium";

    if (/electric|electricity|wire|wires|current|street ?light|bijli|बिजली|तार|करंट|लाइट/.test(t)) {
      category = "Streetlight / Electricity";
      department = "Electrical Department";
      icon = "light";

      if (/hanging|danger|shock|unsafe|hurt|खतरा|लटक|करंट|चोट/.test(t)) {
        urgency = "High";
      }
    } else if (/garbage|trash|waste|kachra|कचरा|गंदगी|सफाई/.test(t)) {
      category = "Garbage / Sanitation";
      department = "Sanitation Department";
      icon = "trash";
    } else if (/water|leak|pipe|pipeline|पानी|पाइप|जल|नल/.test(t)) {
      category = "Water issue";
      department = "Water Department";
      icon = "water";
    } else if (/road|pothole|gaddha|गड्ढा|सड़क|रास्ता/.test(t)) {
      category = "Road damage";
      department = "Roads Department";
      icon = "road";
    }

    if (/urgent|emergency|danger|accident|unsafe|immediately|खतरा|आपातकाल|तुरंत/.test(t)) {
      urgency = "High";
    }

    const sectorMatch = text.match(/sector\s*\d+|सेक्टर\s*\d+/i);
    const location = sectorMatch ? sectorMatch[0] : "";

    setComplaint({
      description: text.trim(),
      category,
      department,
      icon,
      urgency,
      location,
      missing_information: location ? [] : ["Area, street or landmark"],
      clarification_question: location
        ? ""
        : "Please tell us your area, street or nearby landmark.",
      confidence: 0.5,
      ai_mode: "fallback",
    });

    setError("");
  }
}


  function startListening() {
    setError("");
    setTranscript("");
    setComplaint(null);
    setTicket(null);

    if (!SpeechRecognition) {
      setError("Voice recognition is not supported here. Please use Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => setListening(true);

recognition.onresult = (event) => {
  let finalText = "";
  let interimText = "";

  for (let i = 0; i < event.results.length; i++) {
    const txt = event.results[i][0].transcript;

    if (event.results[i].isFinal) {
      finalText += txt + " ";
    } else {
      interimText += txt;
    }
  }

  const displayText = (finalText + interimText).trim();

  if (displayText) {
    setTranscript(displayText);
  }

  if (finalText.trim()) {
    const cleanText = finalText.trim();
    setTranscript(cleanText);
    analyzeComplaint(cleanText);
  }
};

    recognition.onerror = (event) => {
      setListening(false);
      setError(
        event.error === "not-allowed"
          ? "Microphone access denied. Please allow it in browser settings."
          : "We couldn't hear that clearly. Please try again."
      );
    };

    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

 
async function linkTicketToIncident(ticketId) {
  try {
    const response = await fetch(
      `https://echobridge-z5yd.onrender.com/api/incidents/link/${encodeURIComponent(ticketId)}`,
      {
        method: "POST",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Incident linking failed");
    }

    return data;
  } catch (error) {
    console.error("Incident linking error:", error);
    return null;
  }
}
  // Capture location using browser GPS permission
  function useMyLocation() {
    if (!navigator.geolocation) {
      alert("Your browser does not support GPS location.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setComplaint((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));
        alert("Location captured successfully!");
      },
      () => {
        alert("Location permission nahi mili. Map par location select karein.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }


async function createTicket() {
  if (!complaint?.description?.trim()) return;

  setError("");
  setIncidentResult(null);

  try {
    const response = await fetch("https://echobridge-z5yd.onrender.com/api/complaints", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: complaint.description,
        category: complaint.category,
        department: complaint.department,
        urgency: complaint.urgency,
        location: complaint.location,
        latitude: complaint.latitude ?? null,
        longitude: complaint.longitude ?? null,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to submit complaint");
    }

    // Save the generated ticket
    setTicket(data.complaint);

    // Day 5: Link ticket to shared incident
    const ticketId = data.complaint.ticket_id;

    const incidentData = await linkTicketToIncident(ticketId);

    if (incidentData) {
      setIncidentResult(incidentData);
    }

    speak(
      `Your complaint has been saved. Your ticket number is ${ticketId}`
    );

  } catch (err) {
    setError(err.message || "Backend connection failed. Please try again.");
  }
}



  function resetReport() {
    stopListening();
    setTranscript("");
    setComplaint(null);
    setTicket(null);
    setError("");
  }

 
async function findTicket() {
  setTrackingResult(null);
  setTrackingHistory([]);
  setError("");

  if (!trackId.trim()) {
    setError("Please enter a ticket ID.");
    return;
  }

  try {
    const response = await fetch(
      `https://echobridge-z5yd.onrender.com/api/complaints/${encodeURIComponent(trackId.trim())}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Ticket not found");
    }

    setTrackingResult(data.complaint);
    setTrackingHistory(data.history || []);

    speak(`Your report status is ${data.complaint.status}`);
  } catch (err) {
    setError(err.message || "Unable to track ticket.");
  }
}

  function issueIcon(type) {
    if (type === "light") return <Lightbulb size={19} />;
    if (type === "water") return <Droplets size={19} />;
    if (type === "trash") return <Trash2 size={19} />;
    return <Construction size={19} />;
  }
if (showAdmin) {
  return <AdminPanel onBack={() => setShowAdmin(false)} />;
}

    if (showTrackPage) {
    return <TrackComplaint onBack={() => setShowTrackPage(false)} />;
    }
  return (
    <div className="app">
      <Navbar
  onTrackClick={() => setShowTrackPage(true)}
  onAdminClick={() => setShowAdmin(true)}
/>

      {/* HERO */}
      <section className="hero-section" id="home">
        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-dot" />
              COMMUNITY-POWERED REPORTING
            </div>

            <h1>
              Speak up.
              <br />
              <span>We'll follow through.</span>
            </h1>

            <p className="hero-description">
              Broken streetlights, overflowing garbage, damaged roads.
              Report community problems in your own voice and stay updated
              on what happens next.
            </p>

            <div className="hero-buttons">
              <a href="#report" className="primary-btn">
                Report an issue <ArrowRight size={17} />
              </a>
              <a href="#how" className="outline-btn">
                How it works
              </a>
            </div>

            <div className="hero-assurance">
              <ShieldCheck size={17} />
              <span>Simple reporting. Transparent follow-up.</span>
            </div>
          </div>

          <HeroIssueCard />
        </div>
      </section>
{/* Day 7 Civic Dashboard Toggle */}
<section className="dashboard-entry">
  <button
    className="dashboard-open-button"
    onClick={() => setShowDashboard((prev) => !prev)}
    aria-expanded={showDashboard}
  >
    {showDashboard ? "Hide Community Dashboard" : "📊 View Community Dashboard"}
  </button>
</section>

{showDashboard && <CivicDashboard />}
      {/* VALUE STRIP */}
      <section className="value-strip">
        <div className="value-inner">
          <div className="value-item">
            <div className="value-icon"><Mic size={21} /></div>
            <div>
              <strong>Speak naturally</strong>
              <span>No complicated forms</span>
            </div>
          </div>

          <div className="value-divider" />

          <div className="value-item">
            <div className="value-icon"><Activity size={21} /></div>
            <div>
              <strong>Track your report</strong>
              <span>Know what's happening</span>
            </div>
          </div>

          <div className="value-divider" />

          <div className="value-item">
            <div className="value-icon"><Users size={21} /></div>
            <div>
              <strong>Make a difference</strong>
              <span>Better communities together</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how">
        <div className="section-container">
          <div className="section-heading">
            <span className="section-eyebrow">A BETTER WAY TO REPORT</span>
            <h2>From your voice to real action.</h2>
            <p>Reporting an issue should be simple. Following up should be even simpler.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon"><Mic size={22} /></div>
              <h3>Speak</h3>
              <p>Tell us what's wrong in Hindi or English, just like you would to a neighbour.</p>
            </div>

            <div className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon"><ShieldCheck size={22} /></div>
              <h3>We understand</h3>
              <p>Your report is organized into an issue, location and priority for review.</p>
            </div>

            <div className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon"><Activity size={22} /></div>
              <h3>Stay informed</h3>
              <p>Get a report number and follow the progress without repeatedly asking.</p>
            </div>

            <div className="step-card">
              <div className="step-number">04</div>
              <div className="step-icon"><CheckCircle2 size={22} /></div>
              <h3>Follow through</h3>
              <p>Issues stay visible with a timeline of updates and resolution.</p>
            </div>
          </div>
        </div>
      </section>

      {/* REPORT SECTION */}
      <section className="report-section" id="report">
        <div className="report-container">
          <div className="report-intro">
            <span className="section-eyebrow">YOUR VOICE MATTERS</span>
            <h2>What's happening<br />in your neighbourhood?</h2>
            <p>
              Don't let community problems go unnoticed.
              Tell us about it, and we'll help organize your report.
            </p>

            <div className="report-examples">
              <span>Try saying:</span>
              <button onClick={() => {
                const text = "The streetlight near Sector 62 is not working.";
               setTranscript(text);
                setComplaint(null);
                setTicket(null);
                setError("");
                analyzeComplaint(text);
              }}>
                "The streetlight near Sector 62 is not working."
              </button>
              <button onClick={() => {
                const text = "There is garbage piling up near my market.";
                setTranscript(text);
                setComplaint(extractComplaint(text));
                setTicket(null);
                setError("");
              }}>
                "There is garbage piling up near my market."
              </button>
            </div>
          </div>

          <div className="report-box">
            <div className="report-box-header">
              <div>
                <span className="section-eyebrow">VOICE REPORT</span>
                <h3>{listening ? "Listening..." : "Tell us about the issue"}</h3>
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={listening}
                className="language-select"
              >
                <option value="en-IN">English</option>
                <option value="hi-IN">हिन्दी</option>
              </select>
            </div>

            <button
              className={`report-mic ${listening ? "listening" : ""}`}
              onClick={listening ? stopListening : startListening}
            >
              {listening ? <MicOff size={27} /> : <Mic size={27} />}
            </button>

            <p className={`mic-instruction ${listening ? "listening-text" : ""}`}>
              {listening
                ? "Listening to your report · Tap to stop"
                : "Tap to speak · Hindi or English"}
            </p>

            <div className="voice-note">
              <Volume2 size={15} />
              Speak naturally. You can review before submitting.
            </div>

            {error && <div className="error-message">{error}</div>}

            {transcript && (
              <div className="transcript">
                <div className="transcript-head">
                  <span>YOUR MESSAGE</span>
                  <span className="captured"><CheckCircle2 size={13} /> Captured</span>
                </div>
                <p>{transcript}</p>
              </div>
            )}

            {complaint && !ticket && (
  <div className="complaint-review">
    <h2>Review Your Complaint</h2>

    <p>
      Please check the details before submitting your complaint.
    </p>

    {/* AI / Basic Mode */}
    <div className="analysis-mode">
      {complaint.ai_mode === "ai" ? (
        <span className="ai-badge">
          AI analyzed your report
        </span>
      ) : (
        <span className="basic-badge">
          Basic analysis mode · AI key not configured
        </span>
      )}
    </div>

  {/* Complaint Description */}
<div className="review-field">
  <label>Complaint Description</label>
  <textarea
    value={complaint.description || ""}
    onChange={(e) =>
      setComplaint({
        ...complaint,
        description: e.target.value,
      })
    }
    rows={4}
  />
</div>

{/* Voice Complaint Input */}
<VoiceInput
  onTranscript={(text) => {
    const result = extractComplaint(text);

    setComplaint((prev) => ({
      ...prev,
      ...result,
      location: prev.location,
      latitude: prev.latitude,
      longitude: prev.longitude,
    }));
  }}
  textToSpeak={complaint.description}
/>

{/* Category */}
<div className="review-field">
  <label>Category</label>
  <input
    value={complaint.category || ""}
    onChange={(e) =>
      setComplaint({
        ...complaint,
        category: e.target.value,
      })
    }
  />
</div>

    {/* Department */}
    <div className="review-field">
      <label>Assigned Department</label>
      <input
        value={complaint.department || ""}
        onChange={(e) =>
          setComplaint({
            ...complaint,
            department: e.target.value,
          })
        }
      />
    </div>

   {/* Location */}
<div className="review-field">
  <label>Location *</label>
  <input
    type="text"
    placeholder="Enter exact location, sector, street or landmark"
    value={complaint.location || ""}
    onChange={(e) =>
      setComplaint({
        ...complaint,
        location: e.target.value,
      })
    }
  />
</div>

<div className="review-field">
  <button type="button" onClick={useMyLocation}>
    📍 Use My Location
  </button>
  <ComplaintMapPicker complaint={complaint} setComplaint={setComplaint} />
</div>


{/* Smart Location Guidance */}
{!complaint.location?.trim() && (
  <div className="location-guidance">
    <span>📍</span>
    <div>
      <strong>Location is required</strong>
      <p>
        Please use your GPS location or select a point on the map
        so the authorities can find this issue.
      </p>
    </div>
  </div>
)}

    {/* Priority */}
    <div className="review-field">
      <label>Priority</label>
      <select
        value={complaint.urgency || "Medium"}
        onChange={(e) =>
          setComplaint({
            ...complaint,
            urgency: e.target.value,
          })
        }
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
    </div>

    {/* Clarification */}
    {complaint.clarification_question && (
      <div className="clarification-box">
        <strong>More information needed</strong>
        <p>{complaint.clarification_question}</p>
      </div>
    )}

    {/* Submit Button */}
    <button
      onClick={createTicket}
      disabled={!complaint.location?.trim()}
    >
      Submit Complaint
    </button>

    {/* Cancel */}
    <button
      onClick={() => {
        setComplaint(null);
        setError("");
      }}
    >
      Cancel
    </button>
  </div>
)}
            

 
{ticket && (
  <div className="ticket-created">
    <div className="ticket-success-icon">
      <CheckCircle2 size={28} />
    </div>

    <span className="section-eyebrow">REPORT CREATED</span>
    <h3>Your voice has been recorded.</h3>
    <p>Keep your ticket ID to check the report again.</p>

    <div className="ticket-id">
      <span>YOUR REPORT ID</span>
      <strong>{ticket.ticket_id || ticket.id}</strong>
    </div>

    <div className="ticket-meta">
      <div>
        <span>Issue</span>
        <strong>{ticket.category}</strong>
      </div>

      <div>
        <span>Location</span>
        <strong>{ticket.location || "Not provided"}</strong>
      </div>

      <div>
        <span>Department</span>
        <strong>{ticket.department}</strong>
      </div>

      <div>
        <span>Status</span>
        <strong className="submitted-status">● Submitted</strong>
      </div>
    </div>

    {/* Day 5: Shared Incident Information */}
    {incidentResult && (
      <div className="incident-result">
        <h3>
          {incidentResult.type === "duplicate"
            ? "Community Report Matched!"
            : incidentResult.type === "already_linked"
            ? "Incident Already Linked"
            : "New Community Incident Created"}
        </h3>

        <p>
          Incident ID:{" "}
          <strong>{incidentResult.incident_id}</strong>
        </p>

        <p>
          <strong>{incidentResult.report_count}</strong>{" "}
          citizen report(s) are linked to this issue.
        </p>

        <p>Status: {incidentResult.status}</p>

        <p>{incidentResult.message}</p>
      </div>
    )}

    {!incidentResult && (
      <p className="incident-pending">
        Your ticket is saved. Shared incident information is unavailable.
      </p>
    )}

    <button className="cancel-report" onClick={resetReport}>
      Report another issue
    </button>
  </div>
)}

          </div>
        </div>
      </section>

      {/* TRACK SECTION */}
      <section className="track-section" id="track">
        <div className="track-inner">
          <div className="track-icon"><Search size={21} /></div>
          <div className="track-copy">
            <span className="section-eyebrow">NO REPORT LEFT BEHIND</span>
            <h2>Already reported something?</h2>
            <p>Enter your report ID to check its current status.</p>
          </div>

          <div className="track-form">
            <input
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              placeholder="Enter ticket ID (e.g. EB-123ABC)"
            />
            <button onClick={findTicket}>
              Track report <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {trackingResult && (
          <div className="tracking-result">
            <div className="tracking-result-header">
              <CheckCircle2 size={18} />
              <strong>Report found</strong>
            </div>
            <div className="tracking-result-grid">
              <div><span>Ticket ID</span><strong>{trackingResult.ticket_id || trackingResult.id}</strong></div>
              <div><span>Issue</span><strong>{trackingResult.category}</strong></div>
              <div><span>Location</span><strong>{trackingResult.location || "Not provided"}</strong></div>
              <div><span>Status</span><strong>{trackingResult.status}</strong></div>
            </div>

<div className="history-timeline">
  <h4>Report activity</h4>

  {trackingHistory.map((item, index) => (
    <div className="history-item" key={item.id}>
      <div className="history-marker">
        <CheckCircle2 size={16} />
      </div>

      <div className="history-content">
        <strong>{item.new_status}</strong>

        {item.note && <p>{item.note}</p>}

        <span>
          {new Date(item.updated_at).toLocaleString()}
        </span>
      </div>
    </div>
  ))}
</div>

          </div>
        )}

        {error && !complaint && (
          <div className="track-error">{error}</div>
        )}
      </section>
      <footer className="footer">
        <a className="footer-brand" href="#home">
          <span className="footer-logo"><ShieldAlert size={17} /></span>
          <strong>EchoBridge</strong>
        </a>
        <span>Making communities better, one report at a time.</span>
        <a href="#home" className="back-top">Back to top ↑</a>
      </footer>
    </div>
  );
}

export default App;
