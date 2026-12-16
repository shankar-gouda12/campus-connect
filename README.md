# CampusConnect — Campus Event & Registration Management System

**CampusConnect** is a full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application built to help campus coordinators and MCA departments organize events, maintain student profiles, and manage event registrations with live capacity tracking.

---

## Table of Contents

- [Features and Functionality](#features-and-functionality)
- [Technologies Used](#technologies-used)
- [Application Architecture](#application-architecture)
- [API Endpoints](#api-endpoints)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Screenshots & Demonstration](#screenshots--demonstration)
- [AI Development Experience (Code0)](#ai-development-experience-code0)
- [Submission Links](#submission-links)

---

## Features and Functionality

- **Live Campus Dashboard (`/`)**
  - Displays real-time summary metrics: Total Events, Registered Students, Total Registrations, and Upcoming Events via `/api/dashboard/stats`.
  - Previews upcoming campus events with seat availability progress bars.
- **Event Management (`/events`)**
  - Create, view, edit, and delete campus events (`title`, `description`, `date`, `venue`, `capacity`, `category`, `status`).
  - Real-time search across event titles, venues, and categories (`GET /api/events?search=...`).
  - Prevents accidental deletion of events that still have active student registrations (`409 Conflict`).
- **Student Directory (`/students`)**
  - Add and browse student profiles (`name`, `usn`, `email`, `department`) sorted alphabetically.
  - Enforces unique USN and email validation at both the database and API error-handling layers.
  - Instant client-side filtering by student name, USN, or email.
- **Event Registrations (`/registrations`)**
  - Register a student for an event with automated checks for:
    - Student & event existence (`404 Not Found`).
    - Duplicate registration prevention via a compound unique MongoDB index (`{ student: 1, event: 1 }`).
    - Event capacity enforcement (`409 Conflict` when full).
  - Filter registrations by event (`?eventId=...`) or student (`?studentId=...`), and cancel registrations with immediate seat updates.
- **Database Seeding (`npm run seed`)**
  - Populates sample students, upcoming events, and initial registrations for quick testing and demonstration.

---

## Technologies Used

### Frontend
- **React 19** (`react`, `react-dom`) — Component-based UI with hooks (`useState`, `useEffect`).
- **React Router DOM v7** (`react-router-dom`) — Client-side navigation across Dashboard, Events, Students, and Registrations.
- **Vite 8** (`vite`, `@vitejs/plugin-react`) — Fast development server and production bundler.
- **Lucide React** (`lucide-react`) — UI iconography.
- **CSS3** — Custom responsive dashboard styling (`src/style.css`) with sidebar layout, modals, and status pills.

### Backend
- **Node.js (ES Modules)** — Server runtime (`"type": "module"`).
- **Express.js v4** (`express`) — RESTful API routing and centralized error-handling middleware.
- **MongoDB & Mongoose v8** (`mongoose`) — Document database, schema validation, unique compound indexes, and aggregation pipelines.
- **CORS & Dotenv** (`cors`, `dotenv`) — Cross-origin configuration and environment variable management.
- **Nodemon** (`nodemon`) — Hot-reloading during backend development.

---

## Application Architecture

CampusConnect follows a clean **Client–Server (MVC / Service-oriented)** MERN architecture:

```
┌───────────────────────────┐       HTTP / JSON       ┌───────────────────────────────┐       Mongoose ODM       ┌────────────────────┐
│   React + Vite Frontend   │ ◄─────────────────────► │  Express + Node.js REST API   │ ◄──────────────────────► │  MongoDB Database  │
│  (http://localhost:5173)  │    src/services/api.js  │    (http://localhost:5000)    │     models/*.js          │  (campusconnect)   │
└───────────────────────────┘                         └───────────────────────────────┘                          └────────────────────┘
```

### Project Directory Structure

```text
campusconnect/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection helper
│   ├── controllers/
│   │   ├── eventController.js      # Event CRUD + registration count aggregation
│   │   ├── studentController.js    # Student listing & creation
│   │   └── registrationController.js # Registration creation, filtering & cancellation
│   ├── models/
│   │   ├── Event.js                # Event schema (title, venue, capacity, category, status)
│   │   ├── Student.js              # Student schema (name, unique usn & email, department)
│   │   └── Registration.js         # Registration schema + unique {student, event} index
│   ├── routes/
│   │   ├── eventRoutes.js          # /api/events routes
│   │   ├── studentRoutes.js        # /api/students routes
│   │   └── registrationRoutes.js   # /api/registrations routes
│   ├── .env.example                # Environment variable template
│   ├── package.json
│   ├── seed.js                     # Sample database seeder
│   └── server.js                   # Express app, /api/dashboard/stats & error middleware
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EventCard.jsx       # Event card with capacity progress bar
│   │   │   └── Modal.jsx           # Reusable accessible modal dialog
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx       # Stats overview & upcoming events
│   │   │   ├── Events.jsx          # Event search, create, edit & delete
│   │   │   ├── Students.jsx        # Student directory & creation modal
│   │   │   └── Registrations.jsx   # Student-event registration & cancellation
│   │   ├── services/
│   │   │   └── api.js              # Centralized fetch client & response normalizer
│   │   ├── App.jsx                 # Sidebar shell & React Router routes
│   │   ├── main.jsx                # React root mount
│   │   └── style.css               # Responsive portal styling
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## API Endpoints

| Resource | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | Verify API server status |
| **Dashboard** | `GET` | `/api/dashboard/stats` | Get total events, students, registrations & upcoming count |
| **Events** | `GET` | `/api/events` | List events (supports `?search=` & `?status=`) with `registrationCount` |
| **Events** | `GET` | `/api/events/:id` | Get single event with registration count |
| **Events** | `POST` | `/api/events` | Create a new event |
| **Events** | `PUT` | `/api/events/:id` | Update an existing event |
| **Events** | `DELETE` | `/api/events/:id` | Delete an event (blocked if active registrations exist) |
| **Students** | `GET` | `/api/students` | List all students sorted by name |
| **Students** | `POST` | `/api/students` | Create a new student profile |
| **Registrations** | `GET` | `/api/registrations` | List registrations (supports `?eventId=` & `?studentId=`) |
| **Registrations** | `POST` | `/api/registrations` | Register a student for an event (checks capacity & duplicates) |
| **Registrations** | `DELETE` | `/api/registrations/:id` | Cancel a registration |

---

## Setup and Installation

### Prerequisites
- **Node.js** (v18+ or v20+ recommended)
- **npm**
- **MongoDB** (local MongoDB Community Server running on port `27017`, or a MongoDB Atlas connection URI)

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/campusconnect.git
cd campusconnect
```

### 2. Configure Backend Environment & Dependencies
```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (you can copy `backend/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campusconnect
CLIENT_URL=http://localhost:5173
```

*(Optional)* Seed the database with 3 sample students, 3 events, and 3 registrations:
```bash
npm run seed
```

### 3. Install Frontend Dependencies
Open a new terminal from the project root:
```bash
cd frontend
npm install
```

---

## Running the Application

Run both servers in separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
cd backend
npm run dev
# or for production mode:
npm start
```

**Terminal 2 — Frontend React App (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser to use CampusConnect.

---

## Screenshots & Demonstration

> Add your captured screenshots in a `docs/` or `screenshots/` folder and update the links below before final submission.
## 📸 Dashboard Preview

### Overview
The **Coordinator Dashboard** serves as the central control panel for **CampusConnect**, providing real-time visibility into campus activities and student participation:

- **Sidebar Navigation:** Seamless switching between **Dashboard**, **Events**, **Students**, and **Registrations**.
- **Real-Time Metrics:** Live counters pulled directly from MongoDB tracking total events, registered students, total registrations, and upcoming activities.
- **Event Management:** Quick **+ Create an event** workflow alongside an **Upcoming Events** feed displaying capacity limits, schedules, venues, and direct registration views.
- **Full-Stack Architecture:** Built on the **MERN Stack** (MongoDB, Express.js, React, Node.js) with an API-driven workspace status indicator.
<img width="1920" height="1080" alt="Screenshot 2026-12-16 134606" src="https://github.com/user-attachments/assets/3511558e-9be9-4063-a8bb-9a146fa71c2b" />

## 📅 Events Management View

### Overview
The **Events** view provides coordinators with full CRUD (Create, Read, Update, Delete) capabilities to organize and track campus activities:

- **Search & Filtering:** Real-time search bar to filter events by title, venue, or category, paired with a live result counter (`1 events found`).
- **Quick Event Creation:** Prominent **+ Add event** button in the top-right header to schedule new workshops, seminars, or campus activities.
- **Interactive Event Cards:** Displays key metadata at a glance—including category and status badges (`Workshop`, `Upcoming`), event description, date, venue, and live seat availability (`0/75 registered`, `75 seats remaining`).
- **Administrative Controls:** Direct **View registrations** link alongside inline **Edit** and **Delete** action buttons for managing individual event records.

<img width="1920" height="1080" alt="Screenshot 2026-12-16 134613" src="https://github.com/user-attachments/assets/89130d89-221a-4b71-963a-4e23acde2270" />

## 🎓 Students Directory
### Overview
The **Students** view acts as a centralized people directory for managing student profiles eligible for campus event registrations:

- **Search & Lookup:** Instant search bar to filter students by **Name**, **USN** (University Seat Number), or **Email**, accompanied by a live record counter (`0 students`).
- **Student Onboarding:** Prominent **+ Add student** action button in the top-right corner to register new student records into the MongoDB database.
- **Structured Profile Table:** Organizes participant data across four core fields—**Student**, **USN**, **Email Address**, and **Department**—with a clear empty-state prompt when no records have been added yet.

<img width="1920" height="1080" alt="Screenshot 2026-12-16 134617" src="https://github.com/user-attachments/assets/9a0382cc-1c15-429e-82e3-6249c2f711e9" />

## 📝 Event Registrations

### Overview
The **Registrations** view connects student profiles with scheduled campus activities to track event participation across the portal:

- **Quick Enrollment:** Top-right **+ New registration** button allows coordinators to link registered students to active events.
- **Participation Tracking Table:** Organizes enrollment records across five structured columns—**Student**, **USN**, **Event**, **Registered On**, and **Action**—for easy attendance and capacity management.
- **Guided Empty State:** Displays a clear prompt (*"No registrations yet — Create a student and an event, then register them here"*) to guide users through the end-to-end workflow.

<img width="1920" height="1080" alt="Screenshot 2026-12-16 134621" src="https://github.com/user-attachments/assets/35aa80e2-f19a-43b5-a184-c438cb817f0b" />

## ➕ Create Event Modal

### Overview
Clicking **+ Add event** (or **+ Create an event** from the dashboard) opens an interactive modal form that lets coordinators schedule and configure new campus activities without leaving the page:

- **Core Event Details:** Dedicated inputs for **Event title** and a multi-line **Description** to outline session goals and agendas.
- **Scheduling & Venue:** Built-in **Event date and time** picker alongside a **Venue** field (e.g., *MCA Seminar Hall*).
- **Capacity & Classification:** Numeric **Capacity** selector to cap participant sign-ups, paired with dropdown menus for **Category** (*Workshop*, etc.) and **Status** (*Upcoming*, etc.).
- **Form Actions:** Clean **Cancel** and **Create event** buttons that submit the payload directly to the Express/MongoDB backend and update the live events feed.

<img width="1920" height="1080" alt="Screenshot 2026-12-16 134627" src="https://github.com/user-attachments/assets/4cdc758f-a8a1-40d6-9b62-a7ed22599c75" />

- **Dashboard View:** Live stats cards & upcoming campus events with capacity bars.
- **Events Page:** Searchable event grid with Create/Edit modal and delete protection.
- **Students Directory:** Searchable student table with USN badges and profile creation modal.
- **Registrations Page:** Student-to-event enrollment with duplicate/capacity guardrails.

--

## AI Development Experience (Code0)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used as an AI coding assistant inside VS Code for understanding codebase errors, scaffolding controllers from schemas, resolving environment/build failures, and connecting the React frontend to the Express API. Rather than accepting suggestions blindly, every generated change was independently tested against Node.js, Vite, and MongoDB.

### 5 Specific Development Activities Using Code0

#### 1. Debugging ES Module & Dependency Resolution in the Backend (`server.js` & `package.json`)
- **Task:** Resolve `SyntaxError: Cannot use import statement outside a module` when running `node server.js`, along with missing module errors on startup.
- **How Code0 Helped:** Code0 inspected `backend/package.json` and `backend/server.js`, identified the mismatch between `"type": "commonjs"` and ES Module `import` syntax, flagged the missing `dotenv` dependency, and corrected a typo in the DB config import path (`./cofig/db.js` → `./config/db.js`).
- **Independent Verification:** Checked `backend/package.json`, installed `dotenv`, tested `node server.js` directly in PowerShell, and verified that the Express server bound to port `5000` and loaded `MONGO_URI`/`MONGODB_URI` from `.env`.
- **Final Outcome:** Backend server boots cleanly using ES Modules with `npm start` and `npm run dev`.

#### 2. Creating Schema-Driven Express Controllers (`eventController.js`, `studentController.js`, `registrationController.js`)
- **Task:** Implement CRUD controllers and business logic aligned with the Mongoose schemas (`Event`, `Student`, `Registration`).
- **How Code0 Helped:** Used Code0 to draft controller handlers based on the Mongoose models—specifically MongoDB aggregation in `getEvents` to attach `registrationCount` per event, capacity/duplicate validation in `createRegistration`, and resolving a duplicate function declaration `SyntaxError` during refactoring.
- **Independent Verification:** Reviewed every controller route against the schemas (`capacity`, `usn`, `registrationDate`), ran `node` import checks to ensure zero syntax/export collisions, and verified error status codes (`400`, `404`, `409`).
- **Final Outcome:** Clean, modular controllers supporting search, live capacity checks, duplicate registration prevention, and safe event deletion.

#### 3. Troubleshooting Vite Setup & Corrupted Native Bindings (`frontend/`)
- **Task:** Fix `Missing script: "start"`, `'vite' is not recognized`, and `Error: Cannot find native binding ... is not a valid Win32 application` (`@rolldown/binding-win32-x64-msvc`) on Windows.
- **How Code0 Helped:** Code0 diagnosed the nested `frontend/vite-project/` folder structure, verified the truncated `.node` PE binary size (7.4 MB vs 23.1 MB) that triggered Win32 error `193`, simplified `vite.config.js`, and added the missing `"start": "vite"` script and `react-router-dom` dependency.
- **Independent Verification:** Deleted `node_modules` and `package-lock.json`, ran a fresh `npm install`, tested loading the `.node` binary directly in Node.js, and verified `npx vite --version` and `npx vite build`.
- **Final Outcome:** Vite 8 dev server and production build run reliably on Windows without native binding errors.

#### 4. Fixing CSS/JSX Mismatches & Frontend Build Errors (`App.jsx`, `App.css`, `main.jsx`)
- **Task:** Resolve `Failed to resolve import "./styles.css" from "src/main.jsx"` and `[lightningcss minify] Unexpected token Comma` during Vite bundling.
- **How Code0 Helped:** Code0 traced the missing stylesheet import (`style.css` vs `styles.css`), detected that React JSX code for `App` had been pasted inside `src/App.css`, moved the layout component into `src/App.jsx`, cleaned `src/App.css`, and installed the missing `lucide-react` icon package.
- **Independent Verification:** Ran `npx vite build` after the edits and inspected the generated bundle (`dist/`) and browser rendering across all 4 routes (`/`, `/events`, `/students`, `/registrations`).
- **Final Outcome:** Production build completes with 0 errors and renders the full sidebar portal layout.

#### 5. Building the Frontend API Service Layer (`src/services/api.js`)
- **Task:** Connect all React pages (`Dashboard.jsx`, `Events.jsx`, `Students.jsx`, `Registrations.jsx`) to the Express backend endpoints with consistent error handling.
- **How Code0 Helped:** Code0 generated `frontend/src/services/api.js` implementing `getStats`, `getEvents`, `createEvent`, `updateEvent`, `deleteEvent`, `getStudents`, `createStudent`, `getRegistrations`, `createRegistration`, `deleteRegistration`, and `getErrorMessage`, matching the backend JSON shapes and query parameters.
- **Independent Verification:** Cross-checked every payload key (`studentId`, `eventId`, `venue`, `capacity`, `registrationDate`) against the Express controllers (`eventController.js`, `studentController.js`, `registrationController.js`) and `server.js` (`/api/dashboard/stats`), and verified `npx vite build`.
- **Final Outcome:** Seamless end-to-end integration between the React UI and MongoDB-backed REST API.

---

## Submission Links

- **GitHub Repository:** `https://github.com/<your-username>/campusconnect`
- **Demonstration / Screenshots Link:** `<Add link if hosted externally>`
