# Phase 3 — Academic records

## Included

- Student records with unique per-school admission numbers, personal/contact details, date of birth, gender, admission date, class/section, optional parent and student user links, emergency contact, profile photo URL and lifecycle status.
- Teacher profiles linked to existing verified teacher-role accounts in the same school, with unique employee IDs, qualifications, specialization, employment type, joining date and status.
- Class records with unique school-scoped codes, grade, academic year, lifecycle status and embedded sections (capacity and optional class teacher).
- School-scoped CRUD endpoints, pagination (default 20, maximum 100), search and optional status filtering.
- JPG, PNG and WebP photo upload endpoint, maximum 2 MB; generated random filenames; files served from `/uploads`.
- React pages for student, teacher and class/section lists and basic record creation.

## API

All endpoints require a verified JWT. The API obtains the school ID from the authenticated database user; clients cannot select another tenant.

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/academic/students` | Admin, teacher |
| POST | `/api/academic/students` | Admin |
| PATCH / DELETE | `/api/academic/students/:id` | Admin |
| GET / POST | `/api/academic/teachers` | Admin |
| PATCH / DELETE | `/api/academic/teachers/:id` | Admin |
| GET | `/api/academic/classes` | Admin, teacher |
| POST | `/api/academic/classes` | Admin |
| PATCH / DELETE | `/api/academic/classes/:id` | Admin |
| POST | `/api/academic/:entity/:id/photo` | Admin |

List query parameters: `search`, `status`, `page`, `limit`.

Student and teacher DELETE operations mark profiles inactive rather than permanently deleting them. Class deletion is blocked while active students are assigned. Teacher creation requires a teacher user account already registered and associated with the same school. Student parent links similarly require a parent user in the same school.

## Frontend

- `/students` — student search/list and admission form.
- `/teachers` — teacher profile list and form (requires an existing teacher user ID).
- `/classes` — class list and form with comma-separated section names.

## Setup and limitations

Run `npm install` in `backend` and `frontend` after extracting the project. `multer` is included in backend dependencies. The backend upload directory is `backend/src/uploads`.

The profile photo upload endpoint is exposed for API clients but the current React forms do not yet include a file-picker. Student and teacher profile edit screens, bulk import, parent self-service views, section-level capacity enforcement, and full student/teacher account provisioning are follow-on work. This phase has syntax-checked backend source, but dependency installation timed out in the build environment, so a full integration run and Vite production build could not be completed here.
