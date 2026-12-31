# Phase 5 — Fees & Payment Management

Phase 5 adds school-scoped fee structures, invoices, payment collection and printable receipts.

## Backend data models

- `FeeStructure`: reusable fee schedules by academic year and optional class mapping. Each structure contains one or more fee items with amount and frequency.
- `Invoice`: student invoice with item snapshots, subtotal, discount, total, amount paid, balance, due date and status.
- `Payment`: payment ledger entry with receipt number, amount, method, optional transaction reference, date and receiver.

## API

All endpoints require a valid bearer token and are scoped to `req.user.schoolId`.

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/finance/summary` | Admin, parent, student | Billed, collected, outstanding, overdue and recent payments |
| GET | `/api/finance/structures` | Admin, teacher | List active fee structures |
| POST | `/api/finance/structures` | Admin | Create a fee structure |
| PATCH | `/api/finance/structures/:id` | Admin | Update/archive a structure |
| POST | `/api/finance/invoices` | Admin | Create an invoice for one student |
| POST | `/api/finance/invoices/generate-class` | Admin | Generate invoices for a class/section; matching existing invoices are skipped |
| GET | `/api/finance/invoices` | Admin, parent, student | List visible invoices with pagination and optional status filter |
| POST | `/api/finance/payments` | Admin | Record a payment and issue a receipt number |
| GET | `/api/finance/payments` | Admin, parent, student | List visible payment history |
| GET | `/api/finance/payments/:id/receipt` | Admin, parent, student | Retrieve a receipt record |

### Example: create a fee structure

```json
{
  "name": "Annual tuition and activities",
  "academicYear": "2026-27",
  "classIds": [],
  "currency": "INR",
  "items": [
    { "name": "Tuition fee", "amount": 24000, "frequency": "annually" },
    { "name": "Activity fee", "amount": 2500, "frequency": "annually" }
  ]
}
```

### Example: generate class invoices

```json
{
  "classId": "<class ObjectId>",
  "sectionId": "<optional section ObjectId>",
  "feeStructureId": "<fee structure ObjectId>",
  "dueDate": "2027-01-31",
  "discount": 0
}
```

### Example: record a payment

```json
{
  "invoiceId": "<invoice ObjectId>",
  "amount": 5000,
  "method": "upi",
  "transactionReference": "UPI-REFERENCE-123",
  "notes": "January instalment"
}
```

## Frontend

The `/fees` page provides:

- Finance summary cards.
- Fee structure creation with multiple line items and class mapping.
- Bulk invoice generation for a class or section.
- Invoice listing and status filtering.
- Admin payment recording with method and transaction reference.
- Payment history and printable receipt view.
- Student/parent invoice and payment visibility restricted to linked student records.

## Important implementation notes

- Amounts are stored as JavaScript numbers in the database. For production accounting, migrate monetary values to integer minor units (paise) or a Decimal128 strategy before handling high-value/regulated financial workflows.
- The payment endpoint uses a conditional invoice balance update to reject overpayments and a compensating balance update if ledger insertion fails. For stronger guarantees, deploy MongoDB as a replica set and wrap invoice/payment writes in a MongoDB transaction.
- This phase records payments; it does not integrate a payment gateway, initiate online collections, issue tax-compliant invoices, or reconcile bank statements.
- Receipt printing is browser-generated and is not a digitally signed/tax-certified receipt.
- Before production, add audit logging, payment reversal/refund workflows, gateway webhook verification, reconciliation, accounting exports, and automated tests.
