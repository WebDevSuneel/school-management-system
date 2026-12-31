# Phase 8 — Exams, Results & Report Cards

Phase 8 adds school-scoped examination setup, marks entry, result publication and student/parent report cards.

## Features

- Create exams for a class and section, with academic year, exam type, dates, instructions and subject-wise maximum/pass marks.
- Validate class/section membership and ensure selected subjects are active and assigned to the class.
- Teachers can access exams that include their assigned subjects and enter marks only for those subjects. Teacher saves merge their subject marks with existing marks; only administrators can publish final results.
- Validate marks against each subject maximum, support absent entries, and save results as drafts or publish them.
- Student and parent accounts can view published results for their linked student profiles.
- Report cards show subject-wise marks, total, percentage, grade band and class rank (competition ranking; ties share rank).
- Exam records can be archived instead of hard-deleted.

## API

All routes require a valid bearer token and a school-linked account.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/exams` | Admin, teacher, student, parent | List exams visible to the role |
| POST | `/api/exams` | Admin | Create an exam |
| PATCH | `/api/exams/:examId` | Admin | Update exam metadata/status |
| DELETE | `/api/exams/:examId` | Admin | Archive an exam |
| GET | `/api/exams/:examId/students` | Admin, assigned teacher | List students and existing marks |
| PUT | `/api/exams/:examId/results` | Admin, assigned teacher | Save marks; admin can publish |
| GET | `/api/exams/mine` | Student, parent | Published report cards and rank |

## Result payload example

```json
{
  "results": [
    {
      "studentId": "STUDENT_OBJECT_ID",
      "overallRemarks": "Good progress",
      "marks": [
        { "subjectId": "SUBJECT_OBJECT_ID", "marksObtained": 84 },
        { "subjectId": "OTHER_SUBJECT_ID", "absent": true }
      ]
    }
  ],
  "publish": false
}
```

## Setup

No additional packages are required. Existing MongoDB connection, JWT and frontend API configuration are reused. Run `npm install` in `backend` and `frontend`, then start each with `npm run dev`.

## Notes and production hardening

- Results are unique per school, exam and student. Marks are written using a MongoDB bulk upsert.
- The class rank is calculated from published results at report-card read time; for large schools, move this to a cached/aggregated reporting job.
- This phase uses percentage-based grade bands: A+ (90+), A (80–89.99), B (70–79.99), C (60–69.99), D (50–59.99), E (35–49.99), F (below 35). Configure these bands to match the school's official grading policy before production use.
- Add formal exam moderation, audit history, approval workflows, transactional publication and comprehensive integration tests before production deployment.
