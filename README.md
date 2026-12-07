# Academia OS

A full-stack course dashboard and learning workspace built with React, TypeScript, Express, and MongoDB.

- **Live API:** https://academia-server-3cfm.onrender.com

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Mongoose, JWT, bcryptjs
- **Database:** MongoDB (Atlas in production, local instance in development)

## Features

- **Authentication:** Email/password sign-up and login with JWT sessions, plus a 1-click demo student login (`student@academia.dev` / `student123`).
- **Dashboard:** Resume-learning spotlight with inline video preview, aggregate completion ring, 30-day activity heatmap, and course status filters (`All`, `In Progress`, `Completed`).
- **Course Catalog:** Search and filter across categories and difficulty levels, with idempotent course enrollment.
- **Learning Studio:** Split classroom view with embedded video lessons, markdown notes, interactive concept self-check questions, and per-lesson study notes saved to MongoDB.
- **Command Palette:** Press `Cmd/Ctrl + K` from anywhere to jump between pages, courses, and individual lessons.

## Local Development

### Prerequisites

- Node.js 20+
- MongoDB running locally on `mongodb://127.0.0.1:27017/academia` (or a MongoDB Atlas URI)

### 1. Environment Variables

Copy the example env files and fill in your values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

In `server/.env`, set `MONGODB_URI` and a strong `JWT_SECRET`.

### 2. Install & Seed

```bash
cd server
npm install
npm run seed
```

`npm run seed` is idempotent—it creates the demo student (`student@academia.dev` / `student123`), an instructor account, 6 courses (54 lessons), and sample progress without duplicating records if run again.

### 3. Run Locally

```bash
# Terminal 1 (API on port 5000)
cd server
npm run dev

# Terminal 2 (Client on port 5173)
cd client
npm install
npm run dev
```

Vite proxies `/api/*` requests to `http://localhost:5000` during local development.

## Production Build & Deployment

Both apps can be built independently:

```bash
cd server && npm run build
cd ../client && npm run build
```

A [render.yaml](render.yaml) blueprint is included for deploying `server` as a Render Web Service and `client` as a Render Static Site with SPA rewrites.

## API Overview

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Create student account |
| `POST` | `/api/auth/login` | Public | Sign in and receive JWT |
| `GET` | `/api/auth/me` | Bearer | Current user profile and streak |
| `GET` | `/api/courses` | Optional | List courses (`?search=`, `?category=`, `?level=`) |
| `GET` | `/api/courses/:slug` | Optional | Course syllabus and enrollment state |
| `GET` | `/api/enrollments/me` | Bearer | Enrolled courses, stats, and heatmap |
| `POST` | `/api/enrollments/:courseId` | Bearer | Enroll in a course (idempotent) |
| `PATCH` | `/api/enrollments/:courseId/lessons/:lessonId/toggle` | Bearer | Toggle lesson completion and update streak |
| `PUT` | `/api/enrollments/:courseId/lessons/:lessonId/notes` | Bearer | Save or update lesson study notes |

## Contact

Pavaneswar — pavandadi789@gmail.com
