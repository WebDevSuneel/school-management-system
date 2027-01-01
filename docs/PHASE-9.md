# Phase 9 — Notices, announcements and communication

## Delivered

- Notice model with school ownership, category, role audience, optional class targeting, expiry and archive state.
- Notice feed filtered by role and, for students/parents, their linked class records.
- Admin/teacher notice publishing, editing and archiving endpoints.
- Message model with sender, recipient, school, participants, timestamps and read receipts.
- Same-school active-user contact list, conversation summaries, message history and unread count.
- JWT-authenticated Socket.IO connections, user/school rooms, live message and notice events, and typing events.
- React communication page with announcement cards, notice publishing, contacts, conversations and live chat.

## API

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/communication/notices` | Authenticated school users |
| POST | `/api/communication/notices` | Admin, teacher |
| PATCH | `/api/communication/notices/:noticeId` | Admin, teacher |
| DELETE | `/api/communication/notices/:noticeId` | Admin, teacher; archives |
| GET | `/api/communication/contacts` | Authenticated school users |
| GET | `/api/communication/conversations` | Authenticated school users |
| GET | `/api/communication/messages/unread-count` | Authenticated school users |
| GET | `/api/communication/messages/:userId` | Authenticated school users |
| POST | `/api/communication/messages/:userId` | Authenticated school users |

## Configuration

- Backend dependency: `socket.io`.
- Frontend dependency: `socket.io-client`.
- Socket client uses `VITE_API_URL` with its trailing `/api` removed. Default is `http://localhost:5000`.
- Server Socket.IO CORS uses `CLIENT_ORIGIN` (comma-separated origins), matching Express CORS.
- Socket authentication uses the same `JWT_SECRET` as REST authentication.

## Scope and production considerations

Direct messages are currently allowed between active accounts in the same school. Add role-to-role communication policy, abuse reporting, moderation, retention controls, per-user rate limits and operational monitoring before production. No file attachments, push/email delivery, group chat or end-to-end encryption are included. REST remains the source of truth for persistence; Socket.IO delivers live updates.
