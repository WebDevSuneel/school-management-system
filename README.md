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

## First admin / school onboarding
Use the frontend route `/register-school` to create a school and its first administrator. The admin account remains unverified and the school remains pending until the administrator verifies the email OTP. Do not manually promote a public user to `admin`.

For local development without SMTP, set `ALLOW_DEV_OTP=true`; the OTP is returned in the registration API response and logged by the backend. For real email delivery, configure the SMTP settings in `backend/.env`. Never enable development OTP exposure in production.

## Initial API
- `GET /api/health`
- `POST /api/auth/register` (student, teacher, parent)
- `POST /api/auth/register-school`
- `POST /api/auth/verify-email`
- `POST /api/auth/forgot-password` and `/api/auth/reset-password`
- `POST /api/auth/login`
- `GET /api/dashboard/overview` (admin only)
- `GET /api/auth/me` (JWT required)
- `GET /api/users` (admin only)

## Phase 3: student, teacher and class management

The academic API is available under `/api/academic` and requires a verified JWT. All records are scoped to the authenticated user's `schoolId`.

- `GET/POST /api/academic/students`, `PATCH/DELETE /api/academic/students/:id`
- `GET/POST /api/academic/teachers`, `PATCH/DELETE /api/academic/teachers/:id`
- `GET/POST /api/academic/classes`, `PATCH/DELETE /api/academic/classes/:id`
- `POST /api/academic/:entity/:id/photo` (`students` or `teachers`, JPG/PNG/WebP, max 2 MB)

List endpoints accept `search`, `status`, `page`, and `limit`. Administrators manage records; teachers can view students and classes. Teacher profiles link to existing verified teacher-role user accounts. Student profiles can link to a parent user from the same school. Class sections are stored as embedded records. Student and teacher removals are soft status changes; a class with active students cannot be deleted.

Frontend pages: `/students`, `/teachers`, and `/classes`.

## Security notes
This is a development foundation, not a production security audit. Before deployment, add refresh-token/session revocation, audit logs, stricter endpoint-specific rate limiting, CSRF strategy if using cookies, backups, monitoring, file validation, and automated tests. Keep secrets out of source control.

## Phase 2
See `docs/PHASE-2.md` for the authentication and admin endpoints. Configure SMTP in `backend/.env`; for local development only, `ALLOW_DEV_OTP=true` returns a development OTP when SMTP is not configured.

School onboarding: open `/register-school`, register school and administrator, verify the email at `/verify-email`, then sign in. The administrator dashboard reads account counts from MongoDB and provides school-scoped user activation/deactivation.


## Phase 4: subjects and attendance

See `docs/PHASE-4.md` for subject management and daily attendance APIs. The frontend includes `/subjects` and `/attendance`. Attendance supports class/section rosters, present/absent/late/excused statuses, bulk upsert by date, and student/parent self-service history.


## Phase 5: fees and payment management

Finance features are available under `/api/finance` and the `/fees` frontend route. The module includes reusable fee structures, per-student invoices, class/section invoice generation, payment ledger entries, printable receipts, finance summaries, and student/parent visibility based on linked student records.

- `GET/POST /api/finance/structures`, `PATCH /api/finance/structures/:id`
- `POST /api/finance/invoices`, `POST /api/finance/invoices/generate-class`, `GET /api/finance/invoices`
- `POST /api/finance/payments`, `GET /api/finance/payments`, `GET /api/finance/payments/:id/receipt`
- `GET /api/finance/summary`

See `docs/PHASE-5.md` for request examples, role permissions and financial production caveats. This phase records offline/manual payments; it does not connect a payment gateway.

## Phase 6 — Homework & Study Materials

Phase 6 adds assignment publishing, student submissions, grading/feedback, and class-scoped study-material uploads. See [`docs/PHASE-6.md`](docs/PHASE-6.md) for API routes, upload limits, access rules and production notes. Open the module at `/learning` after signing in.

## Phase 7 — Timetable & scheduling

The `/timetable` module provides weekly schedules by class and section. Admins can add, edit and remove periods, assigning a subject, teacher, time and room. The API checks overlapping class, teacher and room allocations. Teachers see their own periods; students and parents see the schedule for their linked student profile. See `docs/PHASE-7.md` for API details and limitations.


## Phase 8 — Exams & results

Phase 8 adds examination setup, subject-wise marks entry, teacher subject permissions, result publication, student/parent report cards, percentage/grade calculations and class ranks. See `docs/PHASE-8.md` for endpoints and setup notes.

## Phase 9 — Notices, announcements and communication

Phase 9 adds school announcements and direct messages with Socket.IO live delivery.

### Features
- Admin and teachers can publish notices to selected school roles. Notices support general, academic, event and urgent categories, optional expiry, editing and archiving.
- Students and parents receive class-targeted notices for classes linked to their student records; school-wide role-targeted notices are also visible.
- Authenticated direct messaging between active users in the same school, conversation history, unread counts and read receipts.
- Socket.IO connections authenticate with the existing JWT. Clients join user and school rooms; message and notice events are emitted to the appropriate rooms.

### Phase 9 endpoints
- `GET /api/communication/notices`
- `POST /api/communication/notices` (admin/teacher)
- `PATCH /api/communication/notices/:noticeId` (admin/teacher)
- `DELETE /api/communication/notices/:noticeId` (admin/teacher; archives)
- `GET /api/communication/contacts`
- `GET /api/communication/conversations`
- `GET /api/communication/messages/unread-count`
- `GET /api/communication/messages/:userId`
- `POST /api/communication/messages/:userId`

### Configuration
Install backend and frontend dependencies as usual. Socket.IO uses the same host as `VITE_API_URL` (with `/api` removed), and server CORS uses `CLIENT_ORIGIN`. Ensure `JWT_SECRET` is configured. Run the backend with `npm run dev` and frontend with `npm run dev`.

### Notes
- Direct messaging is currently available between any active users in the same school. A production deployment should add school policy rules for which roles may contact each other, abuse reporting, moderation, retention limits and message rate limits.
- Attachments, push/email notifications, group conversations and end-to-end encryption are not included in this phase.
- Socket.IO provides live delivery while the REST endpoints remain the source of truth for message persistence and history.
