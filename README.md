# School Management System (MERN)

A modular MERN school ERP starter. This repository establishes the application architecture, authentication, protected routes, role-based access, and dashboard shell. Academic, finance, communication, and reporting modules are designed to be added as separate feature modules.

## Requirements
- Node.js 20+
- MongoDB 7+ (local or Atlas)
- npm

## Structure
- `backend/` Express API, Mongoose models, JWT auth and RBAC
- `frontend/` React + Vite application
- `docs/` architecture and API conventions

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI` and `JWT_SECRET` in `backend/.env`.

### 2. Frontend
In another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

## First admin
For safety, public registration does not allow selecting the `admin` role. Create an account through `/api/auth/register`, then promote that user directly in MongoDB:
```js
db.users.updateOne({ email: "admin@school.test" }, { $set: { role: "admin", isActive: true } })
```
In production, use a one-time, protected bootstrap-admin command instead of a public role selector.

## Initial API
- `GET /api/health`
- `POST /api/auth/register` (student, teacher, parent)
- `POST /api/auth/login`
- `GET /api/auth/me` (JWT required)
- `GET /api/users` (admin only)

## Security notes
This is a development foundation, not a production security audit. Before deployment, add email verification/OTP, password reset, rate limiting, audit logs, CSRF strategy if using cookies, backups, monitoring, file validation, and automated tests. Keep secrets out of source control.
