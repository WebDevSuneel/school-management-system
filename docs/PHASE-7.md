# Phase 7 — Timetable & Class Scheduling

## Included
- Weekly timetable records by school, class, section and academic year.
- Period fields: weekday, start/end time, subject, teacher, room and notes.
- Admin create, edit and delete operations.
- Read-only timetable views for teachers, students and parents.
- Teacher views are restricted to their own assigned periods. Student/parent views are resolved from linked student records.
- Conflict detection rejects overlapping periods for the same class/section, teacher, or named room.
- Subject/class and teacher/school validation before saving.

## API
All routes require a verified, active user JWT.

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/timetable?academicYear=2026-27&classId=...&sectionId=...` | Admin, teacher, student, parent | List timetables; teacher/student/parent results are scoped automatically |
| POST | `/api/timetable/slots` | Admin | Create a period |
| PATCH | `/api/timetable/slots/:slotId` | Admin | Update a period |
| DELETE | `/api/timetable/slots/:slotId` | Admin | Remove a period |

### Example create/update body
```json
{
  "classId": "CLASS_OBJECT_ID",
  "sectionId": "SECTION_OBJECT_ID",
  "academicYear": "2026-27",
  "slot": {
    "day": "monday",
    "startTime": "09:00",
    "endTime": "09:45",
    "subjectId": "SUBJECT_OBJECT_ID",
    "teacherId": "TEACHER_OBJECT_ID",
    "room": "Room 204",
    "notes": "Bring the lab workbook"
  }
}
```

## Notes / production considerations
- Conflict checks are application-level and should be protected against concurrent writes with a transaction or a dedicated scheduling lock in high-concurrency deployments.
- Times are local school wall-clock values (`HH:mm`); configure the school's timezone before adding calendar/date-based events.
- This phase does not implement bell schedules, holidays, substitute-teacher workflows, recurring exceptions, or calendar export.
