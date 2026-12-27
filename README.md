# DevTeam Hub — Developer Collaboration & Project Management Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) project management and developer collaboration platform built with Vite, Tailwind CSS, Recharts, and JWT authentication.

🚀 **Live Demo:** https://dev-team-hub.vercel.app

**GitHub Repository:** https://github.com/Pratik004-PS/DevTeam-Hub

**Backend API:** https://devteam-hub-api.onrender.com

---

## Project Overview

**DevTeam Hub** enables engineering teams to organize projects, track deliverables across Kanban workflows, assign tasks to team members, and monitor project health through real-time analytics dashboards.

### Problem Statement

Small and mid-sized software teams often struggle with fragmented tools—spreadsheets for task lists, chat threads for status updates, and disconnected trackers for deadlines. DevTeam Hub consolidates project planning, task execution, team visibility, and progress analytics into a single, responsive SaaS workspace.

---

## Features

- **Authentication & Security**: User registration, login, `bcryptjs` password hashing, JWT Bearer authentication, protected frontend/backend routes, and resource-level authorization (users only access projects/tasks they own, are members of, or are assigned to).
- **Analytics Dashboard**: Real-time KPI cards (Total Projects, Total Tasks, Completed, Pending, Overdue), Task Status Distribution pie chart, Project Progress stacked bar chart (via Recharts), Recent Tasks list, and Project Activity feed.
- **Project Management**: Full CRUD for projects with name, description, start date, deadline, status (`Active`, `Completed`, `On Hold`), team member assignment, and task completion progress bars.
- **Task Management**: Full CRUD for tasks with title, description, priority (`Low`, `Medium`, `High`), status (`To Do`, `In Progress`, `In Review`, `Completed`), due date, project association, and user assignment.
- **Kanban Board**: 4-column board (`To Do`, `In Progress`, `In Review`, `Completed`) supporting both drag-and-drop and dropdown status updates with database persistence.
- **Search & Filtering**: Search across projects and tasks; filter tasks by project, status, priority, and "Assigned to me".
- **Team Directory**: View registered team members, roles, job titles, and task workload metrics.

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, React Router v7, Axios, Lucide React, Recharts
- **Backend**: Node.js, Express.js, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv`
- **Database**: MongoDB

---

## Architecture

- **Frontend (`client/`)**: Component-driven SPA with `AuthContext` (session persistence & `/api/auth/me` verification), `ToastContext` (global notifications), Axios interceptors for JWT injection and `401` handling, and responsive `AppLayout` (sidebar + topbar).
- **Backend (`server/`)**: Layered MVC-style REST API (`routes/` → `middleware/` → `controllers/` → `models/`) with centralized error handling (`errorHandler.js`), input validation (`validate.js`), JWT route protection (`auth.js`), and automatic audit logging (`Activity`).

---

## Folder Structure

```text
devteam-hub/
├── client/
│   ├── src/
│   │   ├── api/            # Axios client & interceptors
│   │   ├── components/     # Reusable UI, layout, and modal components
│   │   ├── context/        # AuthContext & ToastContext
│   │   ├── pages/          # Login, Register, Dashboard, Projects, ProjectDetails, Kanban, MyTasks, Team
│   │   ├── utils/          # Date, initials, and error formatting helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/             # MongoDB connection (db.js)
│   ├── controllers/        # Auth, Project, Task, Team, Dashboard handlers
│   ├── middleware/         # JWT auth, express-validator, centralized error handler
│   ├── models/             # User, Project, Task, Activity Mongoose schemas
│   ├── routes/             # Express route definitions
│   ├── utils/              # ApiError, asyncHandler, logActivity, seed.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Installation & Environment Configuration

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas connection string)

### 2. Install Dependencies

```bash
# Backend
cd devteam-hub/server
npm install

# Frontend
cd ../client
npm install
```

### 3. Configure Environment Variables

Create `devteam-hub/server/.env` from `.env.example` and replace `<db_password>` with your MongoDB Atlas database user password (do not commit `.env`):

```env
PORT=5000
MONGO_URI=mongodb+srv://pratikshelke004_db_user:<db_password>@pratik18.78hkftq.mongodb.net/devteam-hub?retryWrites=true&w=majority&appName=Pratik18
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **MongoDB Atlas Note**: In MongoDB Atlas → **Network Access**, ensure your current IP address (or `0.0.0.0/0` for development) is allowlisted so the backend can connect to cluster `Pratik18`.

Create `devteam-hub/client/.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Seed Demo Data (Optional)

```bash
cd devteam-hub/server
npm run seed
```
Demo credentials created by the seed script:
- Email: `alex@devteamhub.dev`
- Password: `password123`

---

## Running the Application

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd devteam-hub/server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd devteam-hub/client
npm run dev
```

---

## API Endpoints

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health check | Public |
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Login and receive JWT | Public |
| `GET` | `/api/auth/me` | Get authenticated user profile | Bearer JWT |
| `GET` | `/api/dashboard` | KPIs, chart data, recent tasks & activity | Bearer JWT |
| `GET` | `/api/projects` | List accessible projects (`?status=&search=`) | Bearer JWT |
| `POST` | `/api/projects` | Create a new project | Bearer JWT |
| `GET` | `/api/projects/:id` | Get project details & tasks | Bearer JWT |
| `PUT` | `/api/projects/:id` | Update project | Bearer JWT |
| `DELETE` | `/api/projects/:id` | Delete project & its tasks (owner only) | Bearer JWT |
| `GET` | `/api/tasks` | List/filter tasks (`?project=&status=&priority=&search=&assignedTo=`) | Bearer JWT |
| `POST` | `/api/tasks` | Create a new task | Bearer JWT |
| `PUT` | `/api/tasks/:id` | Update task / move Kanban status | Bearer JWT |
| `DELETE` | `/api/tasks/:id` | Delete task | Bearer JWT |
| `GET` | `/api/team` | List registered users & task counts | Bearer JWT |

---

## Testing Instructions

1. **Frontend Build**:
   ```bash
   cd devteam-hub/client
   npm run build
   ```
2. **Backend & API Smoke Test**:
   - Ensure MongoDB is running and `MONGO_URI` is set in `server/.env`.
   - Start `server` (`npm start`) and verify `GET /api/health` returns `200 OK`.
   - Verify unauthenticated `GET /api/projects` returns `401 Unauthorized`.
   - Test `POST /api/auth/register`, `POST /api/auth/login`, project CRUD, task CRUD, and `GET /api/dashboard`.

---

## Screenshots

> _Placeholder: Add screenshots of the Dashboard, Projects, Kanban Board, and My Tasks views here._

---

## Known Limitations

- Single-workspace model (all registered users appear in the Team directory).
- No real-time WebSocket/Socket.io push updates (data refreshes on navigation/mutation).
- No email invitation or password-reset email delivery in this MVP.
- Drag-and-drop updates task `status` across columns, without custom intra-column sort order persistence.

---

## AI Development Experience – Code0

> _[To be completed by the developer]: Document your actual Code0 usage, prompts, iterations, and observations here._
=======
# DevTeam-Hub

