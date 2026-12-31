# Phase 4 — Subjects and attendance

Phase 4 adds curriculum subject management and daily class attendance to the Phase 3 MERN application.

## Subject API
All endpoints require a verified JWT and a school-linked account.

- `GET /api/phase4/subjects?search=&classId=&status=&page=&limit=` — admin, teacher, student
- `POST /api/phase4/subjects` — admin
- `PATCH /api/phase4/subjects/:id` — admin
- `DELETE /api/phase4/subjects/:id` — admin (archives the subject)

A subject has a unique school-scoped code, name, description, associated classes, optional teacher profile, weekly periods, and active/archived status. Class and teacher references are validated against the current school.

## Attendance API

- `GET /api/phase4/attendance?date=YYYY-MM-DD&classId=&sectionId=` — admin, teacher
- `PUT /api/phase4/attendance/bulk` — admin, teacher
- `GET /api/phase4/attendance/mine?from=YYYY-MM-DD&to=YYYY-MM-DD` — student, parent

Bulk attendance body:

```json
{
  "date": "2026-12-30",
  "classId": "<class ObjectId>",
  "sectionId": "<optional section ObjectId>",
  "records": [
    { "studentId": "<student ObjectId>", "status": "present", "remarks": "" },
    { "studentId": "<student ObjectId>", "status": "absent", "remarks": "Sick leave" }
  ]
}
```

Allowed statuses: `present`, `absent`, `late`, `excused`. The API verifies that every student is active and belongs to the selected class/section and school. Re-saving a date updates the existing student record rather than creating a duplicate. The database enforces one attendance entry per student per date.

## Frontend

- `/subjects` — subject search/list and admin create/archive workflow.
- `/attendance` — admin/teacher class register and bulk attendance; student/parent recent attendance view.

## Operational notes

Run `npm install` in both backend and frontend, configure MongoDB and the Phase 2 environment variables, then run the existing development scripts. This phase was syntax-checked, but a live MongoDB/API integration test requires a configured database. Before production, add automated tests, audit trails for attendance changes, teacher-to-class authorization checks, and a configurable attendance correction window.
