# 🚀 CodeAlpha Full Stack Developer Internship

<div align="center">

![CodeAlpha](https://img.shields.io/badge/CodeAlpha-Full%20Stack%20Developer-6366f1?style=for-the-badge&logo=graduation-cap&logoColor=white)
![Django](https://img.shields.io/badge/Django-Backend-092E20?style=flat-square&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square&logo=react&logoColor=black)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

**This repository contains all the projects completed during the CodeAlpha Full Stack Developer Internship.**

*Intern:* **Sakthirenganathan K** &nbsp;|&nbsp; *Program:* **CodeAlpha Full Stack Developer**

</div>

---

## 📁 Projects Overview

| # | Project | Tech Stack | Live Demo | Repository |
|---|---|---|---|---|
| 1 | 🛒 E-commerce Store | Django, PostgreSQL, Python | [Live](https://codealpha-e-commerce-store.vercel.app) | [GitHub](https://github.com/23CABSAKTHIRENGANATHANk/CodeAlpha_E-commerce-Store) |
| 2 | 🌌 Aetheria Social Media | Django, WebSockets, PWA | [Live](https://socialmedia-phi-roan.vercel.app) | [GitHub](https://github.com/23CABSAKTHIRENGANATHANk/CodeAlpha_Aetheria) |
| 3 | ⚡ TaskFlow Pro | React 19, Django 5, WebSockets | — | [GitHub](https://github.com/23CABSAKTHIRENGANATHANk/codealpha_project-management-tool) |

---

## 🛒 Task 1 — E-commerce Store

<table>
<tr>
<td width="60%">

### CodeAlpha E-commerce Store

A **full-featured online shopping platform** built with Django. Supports product browsing, cart management, wishlist, order checkout with shipping details, and an admin dashboard.

**Key Features:**
- 🔐 User Authentication (Register / Login / Logout)
- 🛍️ Product Catalog with Category Filtering & Search
- 🛒 Shopping Cart with Quantity Management
- ❤️ Wishlist System
- 📦 Order Tracking (Pending → Delivered)
- 🔧 Django Admin Dashboard

</td>
<td width="40%">

**Tech Stack**
```
Backend  : Django 4.2+
Database : SQLite / PostgreSQL
Auth     : Django Session Auth
Storage  : Pillow (Images)
Deploy   : Vercel
```

**Links**
- 📂 [Folder](./CodeAlpha_%20E-commerce%20Store/)
- 📖 [README](./CodeAlpha_%20E-commerce%20Store/README.md)
- 🌐 [GitHub Repo](https://github.com/23CABSAKTHIRENGANATHANk/CodeAlpha_E-commerce-Store)

</td>
</tr>
</table>

---

## 🌌 Task 2 — Aetheria Social Media Platform

<table>
<tr>
<td width="60%">

### Aetheria — Premium Social Media Platform

A **sophisticated social networking platform** with real-time messaging, ephemeral stories, post reactions, hashtag discovery, and Progressive Web App (PWA) support.

**Key Features:**
- 📸 Ephemeral Stories (auto-expire in 24h)
- 🎭 6-type Post Reaction System
- #️⃣ Hashtag Discovery & Trending Topics
- 🔖 Content Bookmarking
- 💬 Real-time Messaging (WebSockets)
- 🔔 Push Notifications (Firebase)
- 📱 PWA — Installable on iOS, Android & Desktop
- ♾️ Infinite Scroll & Skeleton Loading

</td>
<td width="40%">

**Tech Stack**
```
Backend  : Django 4.2 + DRF
Real-time: Django Channels + Redis
Database : Neon PostgreSQL
Storage  : Cloudinary
Notify   : Firebase Admin SDK
Deploy   : Vercel
Mobile   : Capacitor
```

**Links**
- 📂 [Folder](./social%20media/)
- 📖 [README](./social%20media/README.md)
- 🌐 [Live Demo](https://socialmedia-phi-roan.vercel.app)
- 🔗 [GitHub Repo](https://github.com/23CABSAKTHIRENGANATHANk/CodeAlpha_Aetheria)

</td>
</tr>
</table>

---

## ⚡ Task 3 — TaskFlow Pro (Project Management Tool)

<table>
<tr>
<td width="60%">

### TaskFlow Pro — Enterprise Project Management

A **production-ready, real-time project management platform** inspired by Trello, Asana, Jira, Linear and Notion. Features Kanban boards, drag-and-drop, real-time collaboration, and a rich analytics dashboard.

**Key Features:**
- 🔐 JWT Authentication with Role-Based Access (Admin / Pro / Free)
- 🗂️ Kanban Board with Drag & Drop (`@dnd-kit`)
- ⚡ Real-time Updates via WebSockets (Django Channels)
- ✅ Full Task CRUD — Priority, Labels, Due Dates, Assignees
- 💬 Threaded Comments with @mentions
- 📊 Dashboard & Analytics (Recharts)
- 🎨 Command Palette (`Ctrl+K`), Dark/Light Mode
- 🐳 Docker Compose support

</td>
<td width="40%">

**Tech Stack**
```
Frontend : React 19 + TypeScript + Vite
Styling  : Tailwind CSS + Shadcn/UI
State    : Redux Toolkit + TanStack Query
Backend  : Django 5 + DRF
Real-time: Django Channels + Redis
Auth     : JWT (SimpleJWT)
Database : PostgreSQL
Storage  : Cloudinary
Deploy   : Docker / Render
```

**Links**
- 📂 [Folder](./codealpha_3/)
- 📖 [README](./codealpha_3/README.md)
- 🔗 [GitHub Repo](https://github.com/23CABSAKTHIRENGANATHANk/codealpha_project-management-tool)

</td>
</tr>
</table>

---

## 🛠️ Common Tech Skills Demonstrated

| Category | Technologies |
|---|---|
| **Languages** | Python 3, JavaScript (ES6+), TypeScript |
| **Backend** | Django, Django REST Framework, Django Channels |
| **Frontend** | React 19, HTML5, CSS3, Vanilla JS |
| **Databases** | PostgreSQL (Neon), SQLite |
| **Real-time** | WebSockets, Redis, Daphne, Uvicorn |
| **Authentication** | Django Sessions, JWT (SimpleJWT), Firebase |
| **Cloud & Storage** | Cloudinary, WhiteNoise |
| **Deployment** | Vercel, Render, Docker |
| **Dev Tools** | Git, GitHub, VS Code, Postman |

---

## 🗂️ Repository Structure

```
codealpha_task/
├── CodeAlpha_ E-commerce Store/   # Task 1 — Django E-commerce
│   ├── ecommerce/                 #   Django project & store app
│   └── README.md
│
├── social media/                  # Task 2 — Aetheria Social Platform
│   ├── socialmedia/               #   Django project settings
│   ├── posts/                     #   Posts, stories, reactions app
│   ├── users/                     #   User profiles & follows app
│   └── README.md
│
├── codealpha_3/                   # Task 3 — TaskFlow Pro
│   ├── backend/                   #   Django 5 REST API + WebSockets
│   ├── frontend/                  #   React 19 + TypeScript app
│   ├── docker-compose.yml
│   └── README.md
│
└── README.md                      # ← You are here
```

---

## 👤 Intern Profile

| | |
|---|---|
| **Name** | Sakthirenganathan K |
| **Program** | CodeAlpha Full Stack Developer Internship |
| **GitHub** | [@23CABSAKTHIRENGANATHANk](https://github.com/23CABSAKTHIRENGANATHANk) |
| **Duration** | June 2026 |

---

## 📄 License

All projects are open source and available under the [MIT License](LICENSE).

---

<div align="center">

*Built with ❤️ during the CodeAlpha Full Stack Developer Internship*

</div>
