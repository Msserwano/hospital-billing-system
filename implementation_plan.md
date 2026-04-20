# MediCare Hospital Billing System - Implementation Plan

A full-stack hospital billing system with React+Vite+TypeScript frontend, Next.js API routes backend, and PostgreSQL database with Prisma ORM.

## Proposed Changes

### Project Structure

```
c:\hospital billing system\
├── frontend/          # React + Vite + TypeScript + Material UI
│   ├── src/
│   │   ├── components/    # Shared UI components
│   │   ├── pages/         # Page components (Dashboard, Patients, etc.)
│   │   ├── layouts/       # App layout with sidebar
│   │   ├── services/      # API client functions
│   │   ├── types/         # TypeScript interfaces
│   │   ├── theme/         # MUI theme config
│   │   └── data/          # Mock data for initial development
│   └── ...
├── backend/           # Next.js API routes
│   ├── prisma/
│   │   └── schema.prisma  # Database models
│   ├── src/
│   │   ├── app/api/       # REST API endpoints
│   │   └── lib/           # Database client, utilities
│   └── ...
└── database/          # SQL scripts, seed data
```

---

### Frontend (React + Vite + TypeScript + Material UI)

#### [NEW] `frontend/` — Vite React TypeScript project

Initialize with `npx create-vite@latest` and install dependencies:
- `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`
- `react-router-dom`, `recharts` (for charts), `axios`

#### Core Layout & Navigation
- **Sidebar** — Collapsible drawer with MediCare branding, nav links with icons matching the screenshots
- **MainLayout** — Responsive layout: permanent drawer on desktop, temporary on mobile
- **Theme** — Clean blue primary (#4361EE), white/light gray backgrounds, consistent typography

#### Pages (8 total)

| Page | Key Features |
|------|-------------|
| **Dashboard** | 4 stat cards (Patients, Revenue, Pending Invoices, Collections), recent invoices table |
| **Patients** | Search bar, patient cards grid (name, ID, contact, location), Add/Edit/Delete modal |
| **Doctors** | Search bar, doctor cards grid, specialization display, Add/Edit/Delete modal |
| **Appointments** | Data table, status chips, schedule appointment modal |
| **Billing** | Create bill form, patient selector, service dropdown, bill summary sidebar, generate invoice |
| **Services** | Categorized tables (Consultation, Laboratory, etc.), Add/Edit service modal |
| **Invoices** | Stats row, search, table with status chips and action buttons (view, download) |
| **Payments** | Payment tracking table, record payment modal, payment method selection |
| **Reports** | Revenue charts (recharts), date range filters, summary statistics |

#### Shared Components
- `StatsCard` — Reusable stat card with icon, value, label, trend percentage
- `DataTable` — Reusable MUI table with pagination
- `SearchBar` — Search input with icon
- `FormDialog` — Reusable modal for CRUD operations
- `ConfirmDialog` — Delete confirmation dialog
- `StatusChip` — Colored status indicator (Paid, Pending, Overdue)

---

### Backend (Next.js API Routes)

#### [NEW] `backend/` — Next.js project with API routes

Initialize with `npx create-next-app@latest` with TypeScript and App Router.

#### Database Models (Prisma)

| Model | Key Fields |
|-------|-----------|
| **Patient** | id, patientId, firstName, lastName, gender, dob, phone, email, address, region |
| **Doctor** | id, doctorId, firstName, lastName, specialization, phone, email, department |
| **Appointment** | id, patientId, doctorId, date, time, status, notes |
| **Service** | id, serviceId, name, description, category, price |
| **Bill** | id, billId, patientId, items (relation), subtotal, tax, total, status |
| **BillItem** | id, billId, serviceId, quantity, price |
| **Invoice** | id, invoiceId, billId, patientId, amount, dueDate, status |
| **Payment** | id, paymentId, invoiceId, amount, method, date, reference |

#### API Endpoints

| Route | Methods | Description |
|-------|---------|-------------|
| `/api/patients` | GET, POST | List/create patients |
| `/api/patients/[id]` | GET, PUT, DELETE | Get/update/delete patient |
| `/api/doctors` | GET, POST | List/create doctors |
| `/api/doctors/[id]` | GET, PUT, DELETE | Get/update/delete doctor |
| `/api/appointments` | GET, POST | List/create appointments |
| `/api/appointments/[id]` | GET, PUT, DELETE | Get/update/delete appointment |
| `/api/services` | GET, POST | List/create services |
| `/api/services/[id]` | GET, PUT, DELETE | Get/update/delete service |
| `/api/bills` | GET, POST | List/create bills |
| `/api/bills/[id]` | GET, PUT, DELETE | Get/update/delete bill |
| `/api/invoices` | GET, POST | List/create invoices |
| `/api/invoices/[id]` | GET, PUT, DELETE | Get/update/delete invoice |
| `/api/payments` | GET, POST | List/create payments |
| `/api/payments/[id]` | GET, PUT, DELETE | Get/update/delete payment |
| `/api/dashboard/stats` | GET | Dashboard statistics |

---

### Database (PostgreSQL)

#### [NEW] `database/` — SQL schema and seed scripts
- `schema.sql` — Full DDL for all tables
- `seed.sql` — Sample data for development/demo

---

## Verification Plan

### Automated Tests
1. **Frontend build**: `cd frontend && npm run build` — must complete without errors
2. **Backend build**: `cd backend && npm run build` — must complete without errors

### Manual Verification
1. **Frontend dev server**: Run `cd frontend && npm run dev`, open browser and verify:
   - All 8 pages render correctly
   - Sidebar navigation works
   - Forms and modals open/close properly
   - Responsive layout works on mobile viewport
2. **Backend dev server**: Run `cd backend && npm run dev`, verify API routes respond
3. **Visual check**: Compare rendered UI against provided mockup screenshots
