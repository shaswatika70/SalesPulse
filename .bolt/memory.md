# Project memory

## Product intent & audience

- **SalesPulse** — a sales/lead management CRM for sales teams: manage customers, sales representatives, leads, and monitor conversions.
- Educational/starter context: a Python FastAPI + PostgreSQL backend will be built separately by students; frontend must be integration-ready but runs without any backend.
- Explicitly excluded: backend, database, auth, email campaigns, quotations, invoices, third-party CRM integrations.

## Brand personality & voice

- Professional, clean, business-tool tone (senior CRM/solution-architect framing).

## Visual design & UX direction

- Palette: deep blue (primary), orange (accent), white, light grey.
- Layout: collapsible sidebar + top header with breadcrumbs; responsive down to mobile with slide-out menu.
- Dashboard: KPI cards, pipeline funnel chart, leads-by-status bar chart, per-representative performance chart (Recharts), recent leads table.
- Data tables are searchable and responsive; forms use modals; statuses shown via badges.
- Financial amounts formatted in Indian rupee format.

## Decisions, constraints & rationale

- Stack: React + Vite, JavaScript only (.jsx/.js, no TypeScript), React Router, Lucide React, Recharts, Fetch API.
- Folder structure: `src/pages`, `src/components`, `src/layouts`, `src/services`, `src/data`, `src/utils`, `src/styles`.
- Reusable components built: Sidebar, Header, KPICard, DataTable, Modal, FormField, StatusBadge, LoadingState, EmptyState.
- `src/services/api.js` is a centralized Fetch wrapper targeting endpoints: `GET /api/health`, `GET /api/dashboard`, CRUD for `/api/customers`, `/api/representatives`, `/api/leads` (GET/POST + PATCH by id).
- Env config: `VITE_API_BASE_URL` and `VITE_USE_MOCKS`; mock mode (localStorage) is the default so the app works before the backend exists — switching to real backend is just `VITE_USE_MOCKS=false`.
- Mock data: fictional customers, representatives, leads persisted in localStorage.
- Business rules enforced client-side: lead must reference existing customer + representative; deal value ≥ 0; new leads start as "New"; lifecycle New → Contacted → Qualified → Converted/Lost (Converted and Lost are terminal); active pipeline excludes Converted/Lost; conversion % = converted/total × 100 (0 when no leads); all dashboard metrics derived from actual lead records.
- Ships with README.md, `.env.example`, `.gitignore`; verified `npm install`, `npm run dev`, `npm run build` all pass.
- Lint: prop-type validation rule disabled in lint config to keep starter clean.

## Open questions & assumptions

- Lead status on the registration form is selectable, but leads created through it start as "New" per business rules — confirm whether the status field should be hidden on create.
- Exact API request/response contract (field names, error shape) is assumed; will need alignment once students' FastAPI backend is defined.
- Lead sources are a fixed set (not specified) — current options are fictional/assumed.