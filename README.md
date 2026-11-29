# EchoBridge 🌉
### AI-Powered Civic Complaint, Community Incident & Resolution Tracking Platform

<p align="center">
  <b>Making every citizen report count.</b>
</p>

EchoBridge is an AI-powered civic complaint management platform designed to bridge the gap between citizens reporting local problems and authorities managing their resolution.

It enables citizens to report civic issues in natural language, track their complaints through unique ticket IDs, and collectively highlight recurring problems through intelligent incident grouping. By connecting multiple reports about the same issue, EchoBridge helps transform individual complaints into visible community-level incidents.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Problem Statement](#-problem-statement)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [How EchoBridge Works](#-how-echobridge-works)
- [System Architecture](#-system-architecture)
- [AI Complaint Understanding](#-ai-complaint-understanding)
- [Incident Detection & Aggregation](#-incident-detection--aggregation)
- [Complaint Lifecycle](#-complaint-lifecycle)
- [Escalation Engine](#-escalation-engine)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Installation & Setup](#-installation--setup)
- [Environment & Configuration](#-environment--configuration)
- [Future Scope](#-future-scope)
- [Contributing](#-contributing)
- [Author](#-author)

---

## 🌍 Overview

Civic issues such as broken streetlights, overflowing garbage, damaged roads, water leakage, and drainage problems often affect entire communities.

However, these problems are frequently reported as isolated complaints. Authorities may receive multiple reports about the same issue without an easy way to understand the overall scale of the problem.

EchoBridge introduces a community-oriented approach to civic issue reporting.

Instead of treating every complaint as an isolated record, the platform connects individual reports with shared incidents, maintains complaint histories, and monitors unresolved issues through an escalation system.

### Our goal

- Make civic reporting easier and more accessible.
- Help citizens communicate problems in their own language.
- Improve visibility into recurring problems.
- Connect individual reports with shared community incidents.
- Make complaint progress more transparent.
- Help identify unresolved and overdue complaints.

---

## 🚨 Problem Statement

Traditional civic complaint systems face several challenges:

| Problem | Impact |
|---|---|
| Complicated reporting processes | Citizens may avoid reporting issues |
| Language barriers | Citizens may struggle to describe problems in formal language |
| Isolated complaint records | Repeated reports may not reveal the scale of an issue |
| Lack of transparency | Citizens may not know what happened after submitting a complaint |
| Repeated complaints | Authorities may have difficulty identifying common incidents |
| Delayed resolution | Pending issues may remain unnoticed for long periods |

A complaint from one citizen may appear insignificant in isolation, even when dozens of people are experiencing the same problem.

EchoBridge addresses this by connecting complaint reporting, AI-assisted understanding, incident aggregation, tracking, and escalation within a single platform.

---

## 💡 Our Solution

EchoBridge provides a unified workflow for civic complaint reporting and incident management.

Citizens can submit complaints in Hindi, Hinglish, or English using text or voice input. AI assists in understanding the complaint and extracting structured information such as category, department, urgency, and a clearer description.

Each complaint receives a unique ticket ID and is stored for tracking.

The platform then checks whether the complaint can be associated with an existing incident. When similar reports are identified, they can be linked to a shared incident, helping represent the collective impact of a civic problem.

Authorities can manage complaint statuses, while the escalation engine monitors complaint aging and escalation thresholds.

### The core idea

> Individual complaints represent a citizen's experience. Shared incidents represent a community's problem.

---

## ✨ Key Features

### 1. AI-Powered Complaint Understanding
- Understands complaints written in Hindi, Hinglish, and English.
- Converts informal descriptions into structured complaint information.
- Helps improve clarity of complaint descriptions.
- Assists in identifying category, department, urgency, and relevant details.

### 2. Smart Complaint Classification
Organizes complaints into meaningful information that can assist administration with complaint handling and prioritization.

### 3. Voice-Based Complaint Reporting
Allows citizens to use voice input instead of manually typing their complaint, making reporting more accessible and convenient.

### 4. Location-Based Issue Reporting
Supports map-based location selection to associate civic complaints with relevant locations.

### 5. Unique Complaint Tracking
Every submitted complaint receives a unique ticket ID that citizens can use to retrieve their complaint and monitor its progress.

### 6. Complaint Timeline & History
Maintains complaint status history, helping users understand the progression of a complaint through its lifecycle.

### 7. Intelligent Incident Grouping
Connects similar complaints based on matching issue categories and normalized locations, helping identify repeated civic issues.

### 8. Community Incident Aggregation
Multiple complaint records can be associated with a shared incident. The incident report count helps represent how many reports are connected to the same issue.

### 9. Administrative Dashboard
Provides an interface for viewing complaints and managing their status as they move through the workflow.

### 10. Automated Escalation Monitoring
Monitors unresolved complaints based on predefined time thresholds to identify complaints requiring escalation.

---

## 🔄 How EchoBridge Works

```mermaid
flowchart TD
    A[Citizen Reports a Civic Issue] --> B[Text or Voice Input]
    B --> C[AI Complaint Understanding]
    C --> D[Structured Complaint Information]
    D --> E[Complaint Creation]
    E --> F[Unique Ticket ID Generated]
    F --> G[Complaint Saved in Database]
    G --> H[Incident Matching]
    H --> I{Matching Incident Found?}
    I -->|Yes| J[Link to Existing Incident]
    I -->|No| K[Create or Retain Separate Incident]
    J --> L[Citizen Tracking and Admin Management]
    K --> L
    L --> M[Status History and Updates]
    M --> N[Escalation Monitoring]
```

### Step-by-step workflow

1. A citizen reports a civic problem using text or voice.
2. AI analyzes the complaint and helps extract structured information.
3. The citizen's complaint is submitted to the backend.
4. The system generates a unique complaint ticket ID.
5. The complaint is stored in the database.
6. Incident matching checks for similar complaints.
7. Matching complaints may be connected to a shared incident.
8. Administrators can view complaints and update their status.
9. Citizens can track their complaint and view its history.
10. The escalation engine checks unresolved complaints against defined time thresholds.

---

## 🏗️ System Architecture

EchoBridge follows a frontend-backend architecture in which the frontend communicates with the backend through REST APIs.

```mermaid
flowchart TD
    Citizen[Citizen / User]
    Admin[Administrator]

    subgraph Frontend["Frontend Layer - React"]
        UI[Complaint Reporting UI]
        Voice[Voice Input]
        Map[Location Map]
        Tracking[Complaint Tracking]
        Dashboard[Admin Dashboard]
    end

    subgraph Backend["Backend Layer - FastAPI"]
        API[REST API Layer]
        AI[AI Understanding Engine]
        Complaint[Complaint Management]
        Incident[Incident Matching Engine]
        Escalation[Escalation Engine]
    end

    DB[(SQLite Database)]

    Citizen --> UI
    Citizen --> Voice
    Citizen --> Map
    Citizen --> Tracking
    Admin --> Dashboard

    UI --> API
    Voice --> UI
    Map --> UI
    Tracking --> API
    Dashboard --> API

    API --> AI
    API --> Complaint
    Complaint --> Incident
    Complaint --> Escalation

    AI --> API
    Complaint --> DB
    Incident --> DB
    Escalation --> DB
```

### Architecture responsibilities

| Component | Responsibility |
|---|---|
| React frontend | User interface and interaction |
| Voice input | Voice-based complaint entry |
| Map interface | Location selection and visualization |
| FastAPI backend | API handling and application logic |
| AI engine | Complaint understanding and structuring |
| Complaint engine | Complaint creation, retrieval, status management |
| Incident engine | Similar complaint linking and aggregation |
| Escalation engine | Monitoring pending complaints and escalation |
| SQLite database | Persistent storage of application records |

---

## 🤖 AI Complaint Understanding

Citizens do not always write complaints in formal language.

A citizen might report:

> "Hamare area mein 3 din se paani nahi aa raha aur pipeline bhi leak hai."

EchoBridge uses AI-assisted complaint understanding to interpret natural-language descriptions and organize relevant information into a structured format.

### AI processing responsibilities

- Understand the citizen's original complaint.
- Identify the civic issue.
- Generate a clearer complaint description.
- Suggest a category.
- Identify a relevant department.
- Estimate urgency.
- Extract relevant location information when available.

### Example of structured understanding

| Field | Example |
|---|---|
| Original complaint | Hamare area mein 3 din se paani nahi aa raha |
| Category | Water Supply |
| Department | Water Department |
| Priority | High |
| Description | Water supply has been unavailable in the reported area for three days. |

<sub>Example output is illustrative. Actual AI-generated results depend on the complaint and model response.</sub>

AI assists in structuring information; it does not replace administrative decision-making.

---

## 🧩 Incident Detection & Aggregation

One of EchoBridge's central features is its incident grouping mechanism.

### The problem with isolated complaints

Imagine four citizens reporting a broken streetlight on the same road.

Traditional systems might store four separate complaint tickets, making it difficult to recognize that all reports describe one recurring issue.

### EchoBridge's approach

The platform checks matching issue categories and normalized locations to identify complaints that may belong to the same incident.

```mermaid
flowchart TD
    A[Complaint 1] --> E[Incident Matching]
    B[Complaint 2] --> E
    C[Complaint 3] --> E
    D[Complaint 4] --> E

    E --> F[Shared Incident INC-XXXX]
    F --> G[Report Count: 4]
    F --> H[Linked Complaint Records]
```

### Example

| Report | Issue | Location |
|---|---|---|
| EB-1001 | Streetlight Failure | Sector 62 |
| EB-1002 | Streetlight Failure | Sector 62 |
| EB-1003 | Streetlight Failure | Sector 62 |
| EB-1004 | Streetlight Failure | Sector 62 |

These reports may be linked to a common incident.

**Result:**

- Individual ticket IDs remain unique.
- Related complaints can be linked to a shared incident ID.
- The incident maintains an aggregated report count.
- Repeated reports become easier to identify.

### Why incident grouping matters

- Makes repeated problems more visible.
- Helps understand community impact.
- Reduces fragmented visibility of related reports.
- Provides a foundation for data-driven civic prioritization.

---

## 📋 Complaint Lifecycle & Status Management

Every complaint follows a structured lifecycle.

```mermaid
flowchart LR
    A[Submitted] --> B[Acknowledged]
    B --> C[Assigned]
    C --> D[In Progress]
    D --> E[Resolved]
```

### Status descriptions

| Status | Description |
|---|---|
| Submitted | Complaint has been registered |
| Acknowledged | Complaint has been acknowledged |
| Assigned | Complaint has been assigned for handling |
| In Progress | Work is underway |
| Resolved | Issue has been marked resolved |

EchoBridge validates status transitions to prevent invalid workflow changes and maintains complaint history for tracking.

Citizens can use their ticket ID to retrieve complaint information and follow the status progression.

---

## ⏱️ Escalation Engine

Complaints should not remain pending indefinitely.

EchoBridge includes an escalation engine that monitors complaint aging and checks unresolved complaints against predefined escalation thresholds.

### Escalation thresholds

| Level | Time Threshold |
|---|---|
| Level 1 | 48 hours |
| Level 2 | 72 hours |

The escalation system checks active unresolved complaints and excludes resolved complaints from escalation monitoring.

### How it works

1. The escalation engine checks complaint age.
2. Pending complaints are evaluated against escalation thresholds.
3. Eligible complaints are assigned an escalation level.
4. Escalation records are maintained for monitoring.
5. The escalation process can also be triggered through an API.

The backend includes periodic escalation checks, along with an API endpoint for triggering the process manually.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Frontend development and build tooling |
| JavaScript | Application logic |
| CSS | UI styling |
| Leaflet | Interactive maps |
| OpenStreetMap | Map data and visualization |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | API framework |
| REST APIs | Frontend-backend communication |

### Database

| Technology | Purpose |
|---|---|
| SQLite | Complaint, incident, and application data persistence |

### AI

| Component | Purpose |
|---|---|
| AI integration | Natural-language complaint understanding |
| Structured AI output | Complaint classification and information extraction |

---

## 📁 Project Structure

```text
EchoBridge/
│
├── backend/
│   ├── main.py                 # FastAPI application and API routes
│   ├── ai_engine.py            # AI complaint understanding
│   ├── database.py              # Database operations
│   ├── incident_engine.py       # Incident matching and linking
│   ├── escalation_engine.py     # Escalation logic
│   └── requirements.txt          # Python dependencies
│
├── frontend/
│   ├── public/                  # Public assets
│   ├── src/
│   │   ├── App.jsx              # Main frontend application
│   │   ├── AdminPanel.jsx       # Admin interface
│   │   ├── CivicDashboard.jsx    # Civic dashboard
│   │   ├── CivicMap.jsx          # Map interface
│   │   ├── TrackComplaint.jsx     # Complaint tracking
│   │   ├── VoiceInput.jsx        # Voice input
│   │   ├── App.css              # Application styles
│   │   └── index.css             # Global styles
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## 📡 API Documentation

EchoBridge exposes REST APIs through its FastAPI backend.

### Complaint APIs

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/complaints` | Create a complaint |
| `GET` | `/api/complaints` | Retrieve complaints |
| `GET` | `/api/complaints/{ticket_id}` | Retrieve a complaint by ticket ID |
| `PATCH` | `/api/complaints/{ticket_id}/status` | Update complaint status |
| `GET` | `/api/complaints/{ticket_id}/history` | Retrieve complaint history |

### AI APIs

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/understand` | Process and understand a natural-language complaint |

### Incident APIs

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/incidents` | Retrieve incidents |
| `GET` | `/api/incidents/{incident_id}` | Retrieve incident details |
| `POST` | `/api/incidents/link/{ticket_id}` | Link a complaint with an incident |

### Escalation APIs

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/escalations` | Retrieve escalation records |
| `POST` | `/api/escalations/run` | Trigger escalation evaluation |

### Interactive API documentation

FastAPI provides interactive API documentation when the backend is running:

- Swagger UI: `http://127.0.0.1:8000/docs`
- API base URL: `http://127.0.0.1:8000`

---

## 🚀 Installation & Setup

Follow these steps to run EchoBridge locally.

### Prerequisites

Install the following:

- Python
- Node.js
- npm
- Git

### Step 1 — Clone the repository

```bash
git clone https://github.com/abhinav25005229-creator/EchoBridge.git
cd EchoBridge
```

### Step 2 — Setup the backend

Open a terminal:

```powershell
cd backend
pip install -r requirements.txt
```

Run the backend server:

```powershell
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 3 — Setup the frontend

Open a **second terminal** from the project root:

```powershell
cd frontend
npm install
npm run dev
```

The frontend will be available at the local URL shown by Vite, normally:

```text
http://localhost:5173
```

### Step 4 — Open EchoBridge

Open the frontend URL in your browser and start using the platform.

Keep both frontend and backend servers running during testing.

---

## 🔐 Environment & Configuration

EchoBridge may require AI configuration depending on the enabled AI integration.

- Keep API keys and credentials private.
- Configure the backend according to the settings in `backend/config.py`.
- Never commit `.env` files, API keys, tokens, or other secrets.
- The repository's `.gitignore` excludes local environment and database files.

> Do not publish private credentials in source code, screenshots, commits, or issue reports.

---

## 🖼️ Screenshots & Demo

Screenshots and a demonstration video can be added here to showcase the working application.

Suggested screenshots:

- Citizen complaint reporting page
- AI complaint understanding result
- Voice-based complaint entry
- Map-based location selection
- Complaint tracking and status timeline
- Admin dashboard
- Incident aggregation view

<!-- Add screenshots and demo links here when available. -->

---

## 🔮 Future Scope

The following are potential future improvements and are not claims of currently implemented features.

- Authentication and role-based access for citizens, administrators, and departments.
- Real government department integrations.
- Notification system through SMS, email, or WhatsApp.
- Advanced incident matching using semantic similarity and geospatial distance.
- Analytics dashboard for recurring issues and community impact.
- Multilingual support for additional Indian languages.
- Deployment to a scalable cloud infrastructure.
- Audit logs and stronger security controls for production use.
- Real-time updates for complaint status changes.
- Data-driven civic planning and hotspot identification.

---

## 🤝 Contributing

Contributions, ideas, feedback, and suggestions are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request describing your contribution.

---

## 👨‍💻 Author

**Abhinav Kumar**

GitHub: [@abhinav25005229-creator](https://github.com/abhinav25005229-creator)

Project Repository: [EchoBridge](https://github.com/abhinav25005229-creator/EchoBridge)

---

## 📜 License

A license has not yet been specified for this repository. All rights are reserved by default unless a license is added.

---

<p align="center">
  <b>EchoBridge — Turning individual complaints into collective visibility.</b><br/>
  Built with the goal of making every citizen report count.
</p>
## 📸 Screenshots

### 🏠 Home Page
The main landing page of EchoBridge.

![Home Page](screenshots/homepage.png)

### 📝 Complaint Reporting
Citizens can submit complaints with descriptions, categories, and location details.

![Complaint Reporting](screenshots/complaint-report.png)

### 🔍 Complaint Tracking
Track complaint status using a unique ticket ID.

![Complaint Tracking](screenshots/complaint-tracking.png)

### 📊 Admin Dashboard
Monitor complaints, statistics, and manage complaint statuses.

![Admin Dashboard](screenshots/admin-dashboard.png)

### 🚨 Incident Management
Automatically group similar complaints into incidents and identify recurring civic problems.

![Incident Management](screenshots/incident-management.png)
