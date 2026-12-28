# Architecture

## Boundaries
1. React UI: pages, reusable components, route guards.
2. API client: one Axios instance, bearer token injection, centralized 401 handling.
3. Express routes: URL and middleware composition only.
4. Controllers: HTTP request/response orchestration.
5. Services: business rules (expand as modules grow).
6. Models: MongoDB persistence schemas.

## Feature modules
Each domain should own its routes, controller, model, and validation:
- users
- students
- teachers
- parents
- academics (classes, sections, subjects)
- attendance
- fees
- homework
- timetable
- notices
- communication
- examinations
- results
- study-materials
- reports

## Authorization
Authentication answers "who are you?" using a verified JWT.
Authorization answers "what can you do?" using role middleware and, for records, ownership/scope checks. A role check alone is not sufficient for student/parent record access.

## API conventions
- Prefix: `/api`
- JSON responses: `{ success, message, data }`
- Errors: `{ success: false, message }`
- Use HTTP status codes consistently.
- Store dates as ISO-compatible BSON dates; store money as integer minor units (e.g. paise) to avoid floating-point rounding.
