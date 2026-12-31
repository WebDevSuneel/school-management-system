# Phase 6 — Homework, Assignments & Study Materials

Phase 6 adds a school-scoped learning workspace to the Phase 5 MERN application.

## Features

- Publish assignments for a class and section with subject, due date, instructions, maximum marks and up to five attachments.
- Students submit text and/or attachments. A submission is marked late when received after the due date. A student has one current submission per assignment; resubmitting replaces the previous submission.
- Admins and the assigned teacher can review submissions, award marks within the assignment's maximum, and provide feedback.
- Teachers and admins can upload study materials for selected classes or publish general resources for the school.
- Students and parents can view resources for their linked class(es); students can submit work and view linked submission/grade information.
- School scoping is applied to assignments, submissions, classes, subjects, students and materials.

## API

All endpoints require a valid bearer token.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/learning/assignments` | All roles | List assignments visible to the account |
| POST | `/api/learning/assignments` | Admin, teacher | Publish an assignment (multipart, `files[]`) |
| PATCH | `/api/learning/assignments/:id` | Admin, assigned teacher | Update assignment / append files |
| DELETE | `/api/learning/assignments/:id` | Admin | Archive assignment |
| POST | `/api/learning/assignments/:id/submit` | Student | Submit answer text and/or `files[]` |
| GET | `/api/learning/assignments/:id/submissions` | All roles | View permitted submissions |
| PATCH | `/api/learning/submissions/:submissionId/grade` | Admin, assigned teacher | Grade and add feedback |
| GET | `/api/learning/submissions/mine` | Student | List own submissions |
| GET | `/api/learning/materials` | All roles | List visible study materials |
| POST | `/api/learning/materials` | Admin, teacher | Upload one material file |
| DELETE | `/api/learning/materials/:id` | Admin, teacher | Archive material |

## Upload constraints

Uploads are stored under `backend/src/uploads/learning` and served through the existing `/uploads` static route. Maximum size is 15 MB per file. Accepted MIME types include PDF, common Office documents, plain text, and JPEG/PNG/WebP images. The API allows up to five files per assignment or submission and one file per study material.

## Setup

No additional npm dependencies are required; Phase 5 already includes Multer. Restart the backend after updating. Existing `.env` settings and MongoDB are reused.

## Notes before production

- Files currently use local disk storage. Use private object storage (such as S3-compatible storage) and authenticated download URLs in production; the existing static `/uploads` route is not private.
- Add malware scanning, content inspection, quotas, retention/deletion jobs, audit logs, and backups.
- Teacher permissions are checked against the teacher profile linked to the account and the subject assignment. Admin-created assignments are gradeable by administrators.
- Parent visibility relies on the existing `Student.parentUserId` relationship. Student access relies on `Student.userId`.
- Resubmission replaces the current submission record. Add version history if the school needs a complete submission audit trail.
- Frontend currently provides assignment creation, student text submission, material upload/download, and grading. The API accepts student attachment uploads; a dedicated multi-file student submission form and richer teacher editing workflows are follow-up UI improvements.
