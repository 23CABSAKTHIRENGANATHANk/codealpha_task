# ⚡ TaskFlow Pro — Enterprise Project Management Platform

<div align="center">

![TaskFlow Pro](https://img.shields.io/badge/TaskFlow-Pro-6366f1?style=for-the-badge&logo=lightning&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Django](https://img.shields.io/badge/Django-5-092E20?style=flat-square&logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white)
![WebSockets](https://img.shields.io/badge/WebSockets-Real--time-green?style=flat-square&logo=socket.io)
![Docker](https://img.shields.io/badge/Docker-Supported-2496ED?style=flat-square&logo=docker&logoColor=white)

**A production-ready, enterprise-grade project management platform inspired by Trello, Asana, Jira, Linear, and Notion.**

[GitHub](https://github.com/23CABSAKTHIRENGANATHANk/codealpha_project-management-tool) · [Report Bug](https://github.com/23CABSAKTHIRENGANATHANk/codealpha_project-management-tool/issues)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Docker Setup](#docker-setup)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Author](#author)

---

## 🌟 Overview

**TaskFlow Pro** is a full-stack, real-time project management tool built with **React 19 + Django 5 + WebSockets**. It provides teams with a powerful Kanban-style board, drag-and-drop task management, real-time collaboration, and a rich analytics dashboard — all wrapped in a premium dark/light UI.

Built as part of the **CodeAlpha Internship Program**.

---

## ✨ Features

### 🔐 Authentication & Authorization
- User Registration / Login / Logout
- JWT Authentication with Refresh Token flow
- Forgot Password & Reset Password (email-based)
- Protected Routes & Role-Based Access Control
- Roles: **Admin**, **Pro**, **Free**

### 📁 Project Management
- Create, update, archive & delete projects
- Color-coded project cards with status badges
- Project member management (invite by email, assign roles)
- Project activity timeline

### 🗂️ Kanban Board
- Drag & drop task cards between columns (`@dnd-kit`)
- Create, reorder & delete board columns
- **Real-time updates via WebSockets** (Django Channels)

### ✅ Task Management
- Full task CRUD with priority, status, labels & due dates
- Assign tasks to project members
- File attachments (Cloudinary)
- Task duplication support

### 💬 Comments & Collaboration
- Threaded comment system with replies
- Real-time comment updates via WebSocket
- @mention support

### 📊 Dashboard & Analytics
- Stats overview: projects, tasks, completion rate
- Task activity area chart (Recharts)
- Task distribution pie chart
- Recent projects & live activity feed

### 🎨 UI/UX
- Premium dark/light mode with smooth transitions
- Command Palette (`Ctrl+K` / `Cmd+K`)
- Framer Motion animations throughout
- Fully responsive layout
- Toast notifications

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 + TypeScript | Core framework |
| Vite | Build tool |
| Tailwind CSS | Styling |
| Shadcn/UI | Component library |
| Framer Motion | Animations |
| React Router v6 | Routing |
| Axios | HTTP client |
| TanStack Query | Server state management |
| Redux Toolkit | Global state |
| @dnd-kit | Drag and drop |
| Recharts | Data visualization |
| Lucide React | Icons |
| React Hot Toast | Notifications |

### Backend

| Technology | Purpose |
|---|---|
| Django 5 | Core framework |
| Django REST Framework | REST API |
| Django Channels | WebSockets (real-time) |
| Simple JWT | JWT Authentication |
| PostgreSQL | Primary database |
| Redis | Channel layers & caching |
| Cloudinary | File/image storage |
| Daphne / Uvicorn | ASGI servers |
| dj-database-url | DB configuration |
| WhiteNoise | Static file serving |

---

## 📁 Project Structure

```
codealpha_project-management-tool/
├── backend/
│   ├── apps/
│   │   ├── authentication/     # JWT auth, registration, password reset
│   │   ├── users/              # User profiles & avatars
│   │   ├── projects/           # Projects, members, invitations
│   │   ├── tasks/              # Tasks, columns, boards, attachments
│   │   ├── comments/           # Threaded comments
│   │   ├── notifications/      # User notifications
│   │   ├── activity/           # Activity logs
│   │   └── websockets/         # Django Channels consumers
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   └── asgi.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios API client
│   │   ├── components/
│   │   │   ├── board/          # Kanban components
│   │   │   ├── comments/       # Comment threads
│   │   │   ├── layout/         # App layout, sidebar, header
│   │   │   ├── shared/         # Command palette
│   │   │   └── tasks/          # Task modals
│   │   ├── hooks/              # Custom React hooks
│   │   ├── pages/              # Route pages
│   │   ├── store/              # Redux store slices
│   │   ├── types/              # TypeScript interfaces
│   │   └── lib/                # Utility functions
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 14+
- Redis

### 🔧 Backend Setup

```bash
cd backend

# Create & activate virtual environment
python -m venv ../venv
../venv/Scripts/activate        # Windows
# source ../venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
python manage.py migrate --settings=config.settings.development

# Create superuser
python manage.py createsuperuser --settings=config.settings.development

# Start the server
python manage.py runserver --settings=config.settings.development
```

### 🖥️ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your API URL

# Start development server
npm run dev
```

### Access the App

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/v1/ |
| Admin Panel | http://localhost:8000/admin/ |
| WebSocket | ws://localhost:8000/ws/project/:id/ |

---

## 🐳 Docker Setup

```bash
# Start all services (PostgreSQL + Redis + Django + React)
docker-compose up --build
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register/` | Register new user |
| `POST` | `/api/v1/auth/login/` | Login & get tokens |
| `POST` | `/api/v1/auth/logout/` | Logout (blacklist token) |
| `GET` | `/api/v1/auth/me/` | Get current user |
| `GET` | `/api/v1/projects/` | List all projects |
| `POST` | `/api/v1/projects/` | Create a project |
| `GET` | `/api/v1/projects/:id/members/` | List project members |
| `POST` | `/api/v1/projects/:id/members/` | Invite a member |
| `GET` | `/api/v1/tasks/board/:projectId/` | Get Kanban board |
| `POST` | `/api/v1/tasks/` | Create a task |
| `PUT` | `/api/v1/tasks/:id/move/` | Move task between columns |
| `WS` | `/ws/project/:id/` | Real-time project updates |

---

## ⚙️ Environment Variables

### Backend (`.env`)

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
DATABASE_URL=postgresql://user:password@localhost:5432/taskflow_db
REDIS_URL=redis://localhost:6379
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
EMAIL_HOST=smtp.gmail.com
EMAIL_HOST_USER=your@email.com
EMAIL_HOST_PASSWORD=your-app-password
FRONTEND_URL=http://localhost:5173
```

### Frontend (`.env.local`)

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000
```

---

## 🎓 About This Project

This project was built as **Task 3** of the **CodeAlpha Web Development Internship**, demonstrating advanced full-stack development with real-time WebSocket communication, JWT authentication, Kanban boards, and enterprise-level project management features.

---

## 👤 Author

**Sakthirenganathan K**
- GitHub: [@23CABSAKTHIRENGANATHANk](https://github.com/23CABSAKTHIRENGANATHANk)
- Internship: CodeAlpha Web Development

---

## 📄 License

MIT License — feel free to use and modify.
