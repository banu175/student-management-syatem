# 🎓 Student Project Management System (SPMS)
**MERN Stack Hackathon Official Implementation • Problem Statement M03**  
*Race 2 Create • Department of Computer Science & Engineering*

---

## 🌟 Executive Summary
The **Student Project Management System (SPMS)** is a modern, lightweight, university-grade academic SaaS platform engineered for tracking academic project proposals, coordinating faculty guide allocations, auditing milestone progressions, archiving document deliverables, and gathering structured mentor feedback.

The system features an **On-Premise Privacy-First AI Assistant** powered by a local Ollama HTTP API with an intelligent zero-latency rule-based fallback engine, along with a **Progressive Web App (PWA)** architecture supporting synchronized offline read-only project access.

---

## 🛠️ Technology Stack Architecture

| Layer | Technologies Used | Description & Rationale |
|---|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts | Sub-second HMR, accessible UI inspired by Linear, responsive dark/light mode, real-time MongoDB status charts. |
| **Backend** | Node.js, Express.js, JWT, bcryptjs, Multer | Modular RESTful architecture, stateless token auth, role-based guards, strict multipart file upload validation. |
| **Database** | MongoDB Community Server, Mongoose ODM | Strictly indexed collections (`users`, `projects`, `feedbacks`), atomic updates, real-time aggregation pipelines. |
| **AI Engine** | Ollama Local HTTP API (`127.0.0.1:11434`), Configurable Model | 100% on-premise execution, zero paid APIs, zero data leakage, automated rule-based fallback when offline. |
| **Offline / PWA** | Service Worker (`sw.js`), Cache API, LocalStorage Sync | Stale-while-revalidate asset caching, live online/offline network detection banners, synchronized read-only cached project viewing. |

---

## 👥 User Roles & Demonstration Credentials

All accounts are pre-seeded with default password: `Password@123`

| Role | Name | Email | Password | Key Permissions |
|---|---|---|---|---|
| 🛡️ **Admin** | System Administrator | `admin@university.edu` | `Password@123` | Allocate faculty guides, manage users, delete records, view real-time MongoDB statistics. |
| 🧑‍🏫 **Guide 1** | Prof. Kumar | `kumar@faculty.edu` | `Password@123` | Review proposals, advance project statuses, submit 1–5 star ratings & evaluations. |
| 🧑‍🏫 **Guide 2** | Dr. Anita Rao | `anita@faculty.edu` | `Password@123` | Mentorship queue, review submissions, provide milestone feedback. |
| 🎓 **Student 1** | Rahul Sharma (`STU101`) | `rahul@student.edu` | `Password@123` | Submit proposals, edit personal project details, upload documents, launch AI assistant. |
| 🎓 **Student 2** | Priya Patel (`STU102`) | `priya@student.edu` | `Password@123` | Track status milestones, view mentor feedback, upload technical reports. |
| 🎓 **Student 3** | Arun Verma (`STU103`) | `arun@student.edu` | `Password@123` | Manage project proposals, track evaluation stage-gates. |

---

## 📋 9 Mandatory Hackathon Requirements Compliance

| # | Requirement | HTTP Endpoint / Route | Implementation Details |
|---|---|---|---|
| **1** | **Add new student project details** | `POST /api/projects` | Validates `projectId`, `projectTitle`, `technology`, `description`, assigns student owner. |
| **2** | **Display all submitted projects** | `GET /api/projects` | Returns all projects sorted by newest first with student, guide, status, and document metadata. |
| **3** | **Search projects by title or technology** | `GET /api/projects?search=...` | Case-insensitive regex query on `projectTitle`, `technology`, `projectId`, and `studentName`. |
| **4** | **Update project information** | `PUT /api/projects/:id` | Secure route allowing student owner or faculty/admin to update project specifications. |
| **5** | **Delete project records** | `DELETE /api/projects/:id` | Admin or project owner can delete unapproved project records and clean up associated feedbacks. |
| **6** | **Assign project guides to students** | `POST /api/users/assign-guide` | Admin allocates verified faculty guide to project and transitions status to *Under Review*. |
| **7** | **Upload project documents** | `POST /api/projects/:id/documents` | Multer pipeline restricted to PDF, DOCX, ZIP, TXT, PNG, JPG (10MB max limit). |
| **8** | **Update development status** | `PUT /api/projects/:id/status` | Restricted to assigned guide & admin across the 7 statuses: `Submitted`, `Under Review`, `Approved`, `In Progress`, `On Hold`, `Completed`, `Rejected`. |
| **9** | **Provide feedback on submitted projects** | `POST /api/projects/:id/feedback` | Guides submit structured feedback comments and 1–5 star ratings stored in `Feedback` collection. |

---

## 🧠 AI Project Assistant (Section 7)

The local AI assistant runs via `backend/services/aiService.js`:
- **Endpoint:** `POST /api/ai/assistant`
- **Supported Capabilities:**
  1. `abstract`: Generates formal 3-paragraph academic abstracts.
  2. `suggest-title`: Suggests 5 creative, modern academic project titles.
  3. `tech-recommend`: Recommends optimal frontend, backend, database, and library architecture.
  4. `dev-plan`: Generates a structured 4-phase, 8-week engineering development roadmap.
  5. `explain-concept`: Explains complex engineering patterns with architectural code examples.
  6. `review-description`: Audits project proposals against evaluation rubrics.
  7. `progress-summary`: Prepares formal weekly sprint reports for faculty guides.
- **Privacy & Fallback:** If Ollama (`http://127.0.0.1:11434`) is offline or the configured model is missing, the backend seamlessly activates the deterministic rule-based engine. Student data never touches third-party commercial clouds.

---

## 📶 Offline PWA & Service Worker

- **Service Worker (`sw.js`):** Automatically precaches application shell (`/`, `/index.html`, `/manifest.json`, `/favicon.svg`).
- **Synchronized Read-Only Cache:** All project queries and dashboard statistics are mirrored to localStorage upon successful retrieval. When offline, users can inspect, search, and review all previously synchronized records.
- **Live Indicator Banner:** React component dynamically monitors `window.addEventListener('online')` / `'offline'` and displays persistent visual status badges.

---

## 🗄️ Database Schemas (MongoDB)

### 1. User Collection (`users`)
```json
{
  "_id": "ObjectId",
  "name": "Rahul Sharma",
  "email": "rahul@student.edu",
  "passwordHash": "$2a$10$...",
  "role": "student", // "student" | "guide" | "admin"
  "department": "Computer Science & Engineering",
  "studentId": "STU101",
  "createdAt": "2026-11-09T10:00:00Z"
}
```

### 2. Project Collection (`projects`)
```json
{
  "_id": "ObjectId",
  "projectId": "P101",
  "projectTitle": "Online Banking System",
  "studentId": "ObjectId(User)",
  "studentName": "Rahul Sharma",
  "guideId": "ObjectId(User)",
  "guideName": "Prof. Kumar",
  "technology": "MERN Stack",
  "description": "Secure financial portal with JWT authentication...",
  "status": "In Progress", // Submitted | Under Review | Approved | In Progress | On Hold | Completed | Rejected
  "submissionDate": "2026-11-03",
  "documents": [
    {
      "originalName": "P101_System_Architecture_SRS.pdf",
      "fileName": "1731131100-P101_SRS.pdf",
      "filePath": "/uploads/1731131100-P101_SRS.pdf",
      "fileSize": 1048576,
      "mimetype": "application/pdf",
      "uploadedAt": "2026-11-04T10:30:00Z"
    }
  ]
}
```

### 3. Feedback Collection (`feedbacks`)
```json
{
  "_id": "ObjectId",
  "projectId": "ObjectId(Project)",
  "guideId": "ObjectId(User)",
  "guideName": "Prof. Kumar",
  "comments": "Initial architecture looks robust. Ensure strict JWT token refresh.",
  "rating": 5,
  "createdAt": "2026-11-04T10:30:00Z"
}
```

---

## 🚀 Quick Start Guide

### Prerequisites
1. **Node.js:** v18+ (tested on v24.14.1)
2. **MongoDB:** Community Server running locally on port 27017
3. **Ollama (Optional):** Local Ollama service on port 11434 (`ollama run llama3`)

### 1. Start MongoDB
Ensure MongoDB is running locally:
```bash
mongod --port 27017
```

### 2. Seed Database
Seed 1 Admin, 2 Guides, 3 Students, 8 Projects, and sample evaluations:
```bash
cd backend
npm install
npm run seed
```

### 3. Run Backend API Server
```bash
cd backend
npm run dev
# Server listens on http://localhost:5000
```

### 4. Run Frontend Client
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
# Frontend accessible at http://localhost:3000
```

*Note:* When the frontend is built (`cd frontend && npm run build`), the Express backend at `http://localhost:5000` automatically serves both the API and the React production build!

---

## 🧪 Automated Integration Test Suite

Run the full end-to-end integration test suite:
```bash
cd backend
node test-api.js
```

### Verified Test Results:
```text
🧪 Starting Full System Integration Test Suite on port 5005...

✅ MongoDB Connected: 127.0.0.1/student_project_db
Test server active on port 5005.

[Test 1] Server Health Check (GET /api/health) ... ✅ PASSED
[Test 2] Student Login (POST /api/auth/login) ... ✅ PASSED
[Test 3] Guide Login (POST /api/auth/login) ... ✅ PASSED
[Test 4] Admin Login (POST /api/auth/login) ... ✅ PASSED
[Test 5] Verify Current User Identity (GET /api/auth/me) ... ✅ PASSED
[Test 6] Dashboard Real MongoDB Aggregation (GET /api/dashboard/stats) ... ✅ PASSED
[Test 7] Req 1: Add New Student Project Details (POST /api/projects) ... ✅ PASSED
[Test 8] Req 2: Display All Submitted Projects (GET /api/projects) ... ✅ PASSED
[Test 9] Req 3: Search Projects by Technology / Title (GET /api/projects?search=MERN) ... ✅ PASSED
[Test 10] Req 4: Update Project Information (PUT /api/projects/:id) ... ✅ PASSED
[Test 11] Req 6: Assign Project Guide (POST /api/users/assign-guide) ... ✅ PASSED
[Test 12] Req 7: Upload Project Document (POST /api/projects/:id/documents) ... ✅ PASSED
[Test 13] Req 8: Update Development Status (PUT /api/projects/:id/status) ... ✅ PASSED
[Test 14] Req 9: Provide Feedback on Project (POST /api/projects/:id/feedback) ... ✅ PASSED
[Test 15] Guide Assigned Projects (GET /api/projects/guide/:guideId) ... ✅ PASSED
[Test 16] Req 5: Delete Project Record (DELETE /api/projects/:id) ... ✅ PASSED
[Test 17] AI Assistant: Status & Fallback Engine (POST /api/ai/assistant) ... ✅ PASSED

🎉 Results: 17 / 17 tests passed successfully!
```

---

## 📁 Repository Directory Structure

```
student-project-management/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection handler
│   ├── controllers/
│   │   ├── authController.js      # JWT login, register, me
│   │   ├── projectController.js   # Full CRUD, status, feedback, upload
│   │   ├── userController.js      # Users list & guide allocation
│   │   ├── dashboardController.js # Real MongoDB aggregation metrics
│   │   └── aiController.js        # AI assistant dispatcher
│   ├── middleware/
│   │   ├── auth.js                # JWT verification & role guard
│   │   ├── upload.js              # Multer MIME filter & 10MB bounds
│   │   └── errorHandler.js        # Centralized HTTP error handler
│   ├── models/
│   │   ├── User.js                # User Mongoose schema & bcrypt hash
│   │   ├── Project.js             # Project schema & search indexing
│   │   └── Feedback.js            # Guide review & star ratings schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── userRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── aiRoutes.js
│   ├── services/
│   │   └── aiService.js           # Ollama HTTP API & rule fallback
│   ├── uploads/
│   │   └── sample_doc_1.pdf       # Verified document upload store
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                    # Database seed script
│   ├── server.js                  # Express app entry & static hosting
│   └── test-api.js                # Integration test suite (17 tests)
├── frontend/
│   ├── public/
│   │   ├── favicon.svg            # App icon
│   │   ├── manifest.json          # PWA configuration
│   │   └── sw.js                  # PWA service worker cache
│   ├── src/
│   │   ├── components/
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── OfflineBanner.jsx  # Online/Offline live detection
│   │   │   ├── StatsCard.jsx
│   │   │   └── StatusBadge.jsx    # Status pills (7 statuses)
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # User session state & token handling
│   │   │   └── ThemeContext.jsx   # Dark / Light mode toggle
│   │   ├── layouts/
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── AIAssistantPage.jsx     # Section 7 local AI portal
│   │   │   ├── AdminDashboard.jsx      # Section 9 real stats & charts
│   │   │   ├── FeedbackPage.jsx        # Requirement 9 feedback portal
│   │   │   ├── GuideDashboard.jsx      # Mentorship queue & reviews
│   │   │   ├── LoginPage.jsx           # Sign-in & demo account filler
│   │   │   ├── ProfilePage.jsx         # User identity & permissions
│   │   │   ├── ProjectDetailsPage.jsx  # Dossier, docs & reviews
│   │   │   ├── ProjectFormPage.jsx     # Req 1 & 4 Create/Edit
│   │   │   ├── ProjectListPage.jsx     # Req 2 & 3 search & filter
│   │   │   ├── ProjectTrackingPage.jsx # Milestone timeline
│   │   │   ├── RegisterPage.jsx        # Account registration
│   │   │   ├── StudentDashboard.jsx    # Student view & submissions
│   │   │   └── UserManagementPage.jsx  # Req 6 Guide allocation
│   │   ├── services/
│   │   │   ├── api.js                  # Axios client & offline sync
│   │   │   └── offlineStorage.js       # LocalStorage cache mirror
│   │   ├── App.jsx                     # Router & role-based route guards
│   │   ├── index.css                   # Tailwind styles & scrollbars
│   │   └── main.jsx                    # React 18 DOM mount
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🏆 Presentation Highlights for Evaluators

1. **Strict Hackathon Compliance:** Every single requirement (Req 1 through Req 9) is implemented, connected to real database models, and tested.
2. **Real MongoDB Aggregation:** Dashboard metrics and status distribution charts use live MongoDB queries; zero hardcoded mock numbers.
3. **On-Premise AI Privacy:** Local Ollama integration with a robust rule-based fallback ensures zero downtime and absolute data privacy.
4. **Resilient Offline Architecture:** PWA Service Worker caching and automatic LocalStorage read-only mirroring guarantee evaluation availability even without internet connectivity.
5. **Turnkey Setup & One-Click Demo:** Pre-seeded demo credentials and single-click credential auto-fillers allow instant evaluation across Admin, Faculty Guide, and Student roles.
