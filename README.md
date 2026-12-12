# Student Course Management System (EduTrack)

A full-stack web application for managing students, courses, enrollments, notifications and chat.
Students can register, browse and enroll in courses, track progress and message each other;
admins manage courses and students and send notifications.

- **Frontend:** React 19 + Vite, React Router, Axios, Socket.IO client
- **Backend:** Node.js, Express 4, MongoDB (Mongoose), JWT, Socket.IO
- **Security (Task 14):** Helmet, CORS allow-list, express-validator, rate limiting, bcrypt, centralized error handling

---

## Table of Contents

1. [Features](#features)
2. [Project Structure](#project-structure)
3. [Prerequisites](#prerequisites)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [API Reference](#api-reference)
7. [Security, Validation and Error Handling](#security-validation-and-error-handling)
8. [Frontend Routes](#frontend-routes)
9. [Testing Checklist](#testing-checklist)
10. [Troubleshooting](#troubleshooting)
11. [Deployment Notes](#deployment-notes)

---

## Features

**Students**
- Register and log in (JWT authentication)
- Browse courses, view details and enroll
- My Courses, course content, modules, video player, materials
- Progress tracking and certificates
- Profile page, real-time notifications and one-to-one chat

**Admins**
- Separate admin registration and login
- Add, edit and delete courses
- View students and manage enrollments
- Send notifications to all students, a department, or one student
- Reports dashboard and admin chat

**Platform**
- Role-based access control (`student` / `admin`)
- Live notifications and chat over authenticated Socket.IO connections
- Validated, rate-limited, logged and error-handled REST API

---

## Project Structure

```
Student_Course_Management_Project/
├── backend/                  Express + MongoDB API
│   ├── config/
│   │   ├── db.js             MongoDB connection
│   │   ├── cors.js           Trusted origins (shared by Express and Socket.IO)
│   │   └── socket.js         Authenticated Socket.IO server
│   ├── controllers/          authController, courseController, profileController
│   ├── middleware/
│   │   ├── authMiddleware.js     JWT check + requireRole()
│   │   ├── validateRequest.js    Returns 400 with field errors
│   │   ├── loginLimiter.js       Login rate limit
│   │   ├── errorMiddleware.js    Centralized error handler
│   │   └── notFoundMiddleware.js 404 handler
│   ├── models/               User, Course, Enrollment, Message, Notification
│   ├── routes/               auth, courses, profile, messages, notifications
│   ├── services/             authService (bcrypt hashing, login logic)
│   ├── validators/           authValidators, courseValidators
│   ├── .env.example          Template for environment variables
│   └── server.js             App entry point
├── react-frontend/           React (Vite) client
│   ├── src/
│   │   ├── api/              Axios client (JWT interceptor) and socket client
│   │   ├── auth/             AuthContext
│   │   ├── components/       Navbar, ProtectedRoute, NotificationBell, ...
│   │   ├── context/          CourseContext, NotificationContext
│   │   ├── pages/            Student and admin pages
│   │   ├── services/         storage helpers
│   │   └── utils/apiError.js Turns API errors into readable messages
│   └── public/               CSS and legacy scripts
├── mock-api/db.json          Old json-server mock data (not used by the real backend)
├── admin/, auth/, student/   Original static HTML pages (kept for reference)
├── css/, js/                 Assets for the static pages
└── Home page.html
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (and npm)
- A MongoDB database: [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) or a local MongoDB server

---

## Getting Started

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Edit `.env` and fill in `MONGO_URI` and `JWT_SECRET` (see [Environment Variables](#environment-variables)).
Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the API:

```bash
npm run dev      # development (nodemon)
npm start        # production
```

The API runs at `http://localhost:5000`. Check it at `http://localhost:5000/api/health`.

### 2. Frontend

```bash
cd react-frontend
npm install
```

Create `react-frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

Start the client:

```bash
npm run dev
```

Open `http://localhost:5173`.

### 3. Create your first accounts

1. Open **Register** and create a student account (password: at least 12 characters, with uppercase, lowercase, number and special character).
2. Open **Admin** on the register page to create an admin account.
3. Log in using the matching tab (Student / Admin) on the login page.

### Other frontend scripts

| Command | Purpose |
|---|---|
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## Environment Variables

### `backend/.env`

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | API port (default `5000`) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random secret used to sign tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime, e.g. `1h` (also accepts the older `JWT_EXPIRE`; default `1d`) |
| `CLIENT_URL` | No | Allowed browser origin(s), comma-separated (default `http://localhost:5173`) |
| `TRUST_PROXY` | No | Set to `1` when running behind a reverse proxy so rate limiting sees real client IPs |

### `react-frontend/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API, including `/api/v1` |
| `VITE_SOCKET_URL` | Socket.IO server URL |

> Never commit real `.env` files. `.env.example` is the only env file tracked by Git.

---

## API Reference

Base URL: `http://localhost:5000/api/v1`. Send the token as `Authorization: Bearer <token>` on protected routes.

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a student |
| POST | `/auth/admin/register` | Public | Register an admin |
| POST | `/auth/login` | Public (rate limited) | Log in and receive a JWT |

Register body: `name`, `email`, `password` (12 to 72 characters), optional `department`, `studentId`, `year`.
Admin register body: `name`, `adminId`, `email`, `password`, optional `department`.
Login body: `email`, `password`.

### Courses

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/courses?page=1&limit=50` | Public | List courses (newest first; `limit` max 100) |
| GET | `/courses/:id` | Public | Get one course |
| POST | `/courses` | Admin | Create a course |
| PUT | `/courses/:id` | Admin | Update a course |
| DELETE | `/courses/:id` | Admin | Delete a course |

Course body: `title` (max 100), `description` (max 1000), `instructor` (max 100), `duration` (max 50), `price` (number, 0 or more).

### Profile

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/profile` | Logged in | Get own profile |
| PUT | `/profile` | Logged in | Update own name |
| GET | `/profile/students` | Logged in | List other users (for chat) |

### Messages

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/messages/:userId` | Logged in | Last 100 messages between you and another user |

Sending messages happens over Socket.IO (`send_message` event).

### Notifications

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/notifications` | Logged in | Your latest 50 notifications |
| PATCH | `/notifications/read-all` | Logged in | Mark all as read |
| PATCH | `/notifications/:id/read` | Logged in | Mark one as read |
| POST | `/notifications/send` | Admin | Send to all, a department, or `student:<id>` |
| GET | `/notifications/sent` | Admin | History of notifications you sent |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server health check |

### Response format

Validation errors (HTTP 400):

```json
{
  "message": "Validation failed",
  "errors": [
    { "field": "password", "message": "Password must contain between 12 and 72 characters" }
  ]
}
```

Other errors return `{ "message": "..." }` with the matching status code.

---

## Security, Validation and Error Handling

| Area | Implementation |
|---|---|
| Password storage | bcrypt, 12 rounds, stored in `passwordHash` (never returned by the API) |
| Authentication | JWT (HS256), checked in `authMiddleware.js`; Socket.IO connections also require a valid token |
| Authorization | `requireRole("admin")` on course writes and admin notification routes; users only access their own profile and messages |
| CORS | Allow-list from `CLIENT_URL`; disallowed origins get 403. Same list is used for Socket.IO |
| Security headers | `helmet()` |
| Validation | `express-validator` on auth, course, profile, notification and ID params; Mongoose schema validation as a second layer |
| Mass assignment | Course writes accept only title, description, instructor, duration, price |
| Rate limiting | Login: 10 attempts per IP per 15 minutes (429 afterwards) |
| Request size | JSON and form bodies limited to 100 kb |
| Logging | `morgan("combined")`; request bodies, passwords and tokens are never logged |
| Error handling | Order: parsers and routes, then 404 handler, then centralized error handler. Unexpected errors return a generic 500 with no stack trace |
| Query performance | `.lean()` on read-only queries, pagination on the course list, indexes on enrollments, messages, notifications and courses |
| Process safety | Handlers for unhandled rejections and uncaught exceptions; graceful shutdown on SIGINT/SIGTERM |
| Secrets | `.env` is git-ignored; `.env.example` holds placeholders only |

---

## Frontend Routes

**Public:** `/`, `/login`, `/register`, `/admin-register`, `/forgot-password`, `/reset-password`

**Student:** `/student-dashboard`, `/courses`, `/course-details/:id`, `/enrollment-success`, `/my-courses`, `/start-course/:id`, `/course-content/:id`, `/module/:id/:moduleIndex`, `/video-player/:id/:moduleIndex`, `/materials/:id/:moduleIndex`, `/progress`, `/certificate`, `/notifications`, `/chat`, `/profile`

**Admin:** `/admin-dashboard`, `/admin-courses`, `/add-course`, `/edit-course/:id`, `/admin-students`, `/manage-enrollment`, `/admin-notifications`, `/admin-chat`, `/admin-reports`

Unknown paths show a Not Found page.

---

## Testing Checklist

| Test | Expected |
|---|---|
| Invalid registration email | 400 |
| Missing required fields | 400 |
| Duplicate email | 409 |
| Incorrect login password | 401 |
| Missing JWT | 401 |
| Expired or invalid JWT | 401 |
| Student calling an admin endpoint | 403 |
| Invalid MongoDB ID | 400 |
| Unknown API route | 404 |
| Unexpected server error | Controlled 500 |
| More than 10 login attempts in 15 minutes | 429 |
| Password in MongoDB | Bcrypt hash (starts with `$2`) |
| Updating or reading another user's profile or messages | Not possible (always scoped to the token's user) |

Example with curl:

```bash
curl -i -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nobody@example.com","password":"wrong"}'
```

---

## Troubleshooting

- **`Cannot find module 'helmet'` (or `express-validator`, `express-rate-limit`):** run `npm install` inside `backend/`.
- **MongoDB connection failed:** check `MONGO_URI`, and on Atlas allow your IP under Network Access.
- **CORS error in the browser:** make sure `CLIENT_URL` exactly matches the frontend origin (scheme, host and port, no trailing slash).
- **"Too many login attempts":** wait 15 minutes or restart the backend (the limiter is held in memory).
- **Registration says the password is too short:** passwords must now be at least 12 characters.
- **Socket shows "Authentication required":** log in again so a fresh token is stored for the session.
- **Frontend cannot reach the API:** confirm `VITE_API_URL` includes `/api/v1` and the backend is running.

---

## Deployment Notes

- Set all environment variables on the host; do not upload `.env`.
- Set `CLIENT_URL` to your deployed frontend URL (comma-separate multiple origins).
- Set `TRUST_PROXY=1` behind a proxy or load balancer.
- Run behind a process manager or a platform that restarts crashed instances.
- With more than one server instance, replace the in-memory rate limiter with a shared store such as Redis.
- If secrets were ever committed to Git, rotate them. Adding `.gitignore` does not remove them from history.

---
