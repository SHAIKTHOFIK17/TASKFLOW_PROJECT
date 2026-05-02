# TaskFlow — Asana Clone

A full-stack project management app with a beautiful Kanban board UI.

---

## 🚀 Quick Start

### 1. Database Setup

Run MySQL and execute the init SQL:

```bash
mysql -u root -p < backend/config/init.sql
```

This creates the `asana_clone` database with all tables and demo data.

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
npm install

# Create tables first
mysql -u root -p < config/init.sql

# Seed users with correct password hashes
npm run seed

npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

---

## 🔑 Demo Login

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@taskflow.com | admin123 |
| User | alex@demo.com | password123 |
| User | sarah@demo.com | password123 |
| User | marcus@demo.com | password123 |

> **Admin** gets access to the full Admin Panel at `/admin`

---

## 📁 Project Structure

```
asana-clone/
├── backend/
│   ├── config/
│   │   ├── db.js          # MySQL connection pool
│   │   └── init.sql       # Database schema + seed data
│   ├── controllers/       # Request handlers
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── services/          # Business logic
│   │   ├── authService.js
│   │   ├── projectService.js
│   │   ├── taskService.js
│   │   └── userService.js
│   ├── routes/            # Express routes
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   ├── server.js          # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/           # Axios API client
    │   ├── components/
    │   │   ├── auth/
    │   │   ├── board/     # KanbanColumn, TaskCard
    │   │   ├── layout/    # Sidebar, Topbar, AppLayout
    │   │   └── modals/    # TaskModal, CreateProjectModal
    │   ├── context/       # AuthContext
    │   ├── pages/         # HomePage, ProjectBoard, MyTasks
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🛠 API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/profile | Get profile (auth) |

### Projects
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/projects | Get all projects |
| POST | /api/projects | Create project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |

### Tasks
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/tasks/project/:projectId | Get tasks by project |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| PATCH | /api/tasks/:id/status | Update status (Kanban drag) |
| DELETE | /api/tasks/:id | Delete task |

### Admin (requires admin role)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/admin/dashboard | Stats & overview |
| GET | /api/admin/users | All users |
| POST | /api/admin/users | Create user |
| PUT | /api/admin/users/:id | Update user |
| DELETE | /api/admin/users/:id | Delete user |
| PATCH | /api/admin/users/:id/toggle-status | Activate/deactivate |
| GET | /api/admin/projects | All projects |
| POST | /api/admin/projects | Create project (assign owner) |
| PUT | /api/admin/projects/:id | Update project |
| DELETE | /api/admin/projects/:id | Delete project |
| GET | /api/admin/projects/:id/members | Project members |
| POST | /api/admin/projects/:id/assign | Add member |
| POST | /api/admin/projects/:id/bulk-assign | Bulk add members |
| DELETE | /api/admin/projects/:id/members/:uid | Remove member |
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/users/project/:id/members | Get project members |
| GET | /api/users/search?q= | Search users |
| PUT | /api/users/profile | Update profile |

---

## ✨ Features

- 🔐 JWT Authentication (login + register)
- 📋 Kanban Board with drag-and-drop
- 📁 Multiple Projects per user
- ✅ Task CRUD with priorities & due dates
- 🏠 Dashboard with project overview
- 📌 My Tasks view across all projects
- 🎨 Beautiful animated UI with Tailwind CSS
- 📱 Collapsible sidebar
