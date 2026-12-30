# Phase 2 — Authentication and Admin Management

## Implemented
- School registration creates a pending `School` and first `admin` user.
- Six-digit email OTP verification; OTP is SHA-256 hashed in MongoDB, expires after 10 minutes, and has a five-attempt limit.
- School activates after its admin verifies the email.
- Resend verification code.
- Login rejects unverified, disabled, or pending-school admin accounts.
- Forgot/reset password by one-time email OTP.
- JWT includes user ID, role and school ID; middleware reloads the user from MongoDB for current account status.
- Admin-only, school-scoped user list and account activation/deactivation.
- Admin overview returns live user counts from MongoDB.
- React pages for school registration, verification, recovery, reset and user management.

## API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register-school` | Public school onboarding |
| POST | `/api/auth/register` | Public non-admin user registration |
| POST | `/api/auth/verify-email` | Public OTP verification |
| POST | `/api/auth/resend-verification` | Public OTP resend |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/forgot-password` | Public |
| POST | `/api/auth/reset-password` | Public OTP reset |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/dashboard/overview` | Admin |
| GET | `/api/users` | Admin, same school only |
| PATCH | `/api/users/:id/status` | Admin, same school only |

## School registration example
```json
{
  "schoolName": "Green Valley School",
  "schoolEmail": "office@greenvalley.test",
  "schoolPhone": "+91-9876543210",
  "city": "Ghaziabad",
  "state": "Uttar Pradesh",
  "firstName": "School",
  "lastName": "Administrator",
  "email": "admin@greenvalley.test",
  "password": "ChangeMe123!"
}
```

## Local OTP delivery
Set `ALLOW_DEV_OTP=true` in development and leave SMTP values empty to receive a development-only OTP in the API response and backend console. Configure SMTP for actual email delivery. `NODE_ENV=production` never returns development OTPs and fails closed if SMTP is not configured.

## Before production
Add a formal school approval/tenant onboarding workflow, refresh-token/session revocation, audit logs, stricter endpoint-specific throttling, CAPTCHA, email provider verification, monitoring, backups, and automated tests. Every future domain controller must enforce school and record ownership, not only role checks.
