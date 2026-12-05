# SalesPulse

SalesPulse is a professional, responsive sales and lead management application (CRM) built with React. Sales teams can maintain customer information, register sales representatives, manage leads and monitor conversions from a clean dashboard.

## Features

- **Sales Dashboard** - KPI cards (total customers, total leads, active leads, converted leads, active pipeline value, conversion rate), a sales pipeline funnel chart, leads-by-status chart, lead performance by representative and a recent leads table. All amounts are shown in Indian rupee format.
- **Customer Management** - searchable customer directory with add and edit forms.
- **Sales Representative Management** - register representatives and toggle their active status.
- **Lead Management** - register leads (title, customer, representative, source, estimated deal value, expected closure date, status), track the lifecycle New -> Contacted -> Qualified -> Converted/Lost, with search and filters by status, representative and customer.

## Business rules

- Every lead must belong to an existing customer.
- Every lead must have an assigned sales representative.
- Estimated deal value cannot be negative.
- New leads always start with the **New** status.
- **Converted** and **Lost** are terminal statuses.
- Active pipeline value excludes Converted and Lost leads.
- Conversion percentage = converted leads / total leads x 100 (0 when there are no leads).
- Dashboard metrics are calculated from actual lead records.

## Tech stack

- React 18 + Vite (JavaScript)
- React Router for navigation
- Recharts for charts
- Lucide React for icons
- Centralized Fetch API wrapper (src/services/api.js)

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

### Production build

```bash
npm run build
npm run preview
```

## Mock mode vs real backend

The app ships with fictional customers, representatives and leads persisted in the browser localStorage, so it works with **no backend**.

Environment variables (copy .env.example to .env):

| Variable | Default | Purpose |
| --- | --- | --- |
| VITE_API_BASE_URL | /api | Base URL of the backend API |
| VITE_USE_MOCKS | true | When true, requests are served from localStorage mock data. Set to false to call the real API. |

To reset the seeded mock data, clear your browser localStorage (keys prefixed with salespulse:).

## API endpoints the frontend is ready to integrate with

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | Health check |
| GET | /api/dashboard | Pre-computed dashboard metrics |
| GET / POST | /api/customers | List / create customers |
| PATCH | /api/customers/{id} | Update a customer |
| GET / POST | /api/representatives | List / create representatives |
| PATCH | /api/representatives/{id} | Update a representative |
| GET / POST | /api/leads | List / create leads |
| PATCH | /api/leads/{id} | Update a lead (including status changes) |

The backend (Python FastAPI + PostgreSQL) is developed separately; all requests go through src/services/api.js, so pointing the app at the real server only requires setting VITE_USE_MOCKS=false and VITE_API_BASE_URL.

## Project structure

```
src/
+-- components/   # Reusable UI (KPICard, DataTable, Modal, FormField, StatusBadge, ...)
+-- data/         # Fictional mock data
+-- layouts/      # App shell: Sidebar, Header (breadcrumbs), AppLayout
+-- pages/        # Dashboard, Customers, Representatives, Leads
+-- services/     # Centralized API wrapper + localStorage persistence
+-- styles/       # Global design tokens and page styles
```

## Deployment

The app deploys as a static site (Vercel, Netlify, etc.). For Vercel: import the repository, use the default Vite settings, and set the environment variables above. When your backend runs on another origin, set the API base URL accordingly (for example https://your-api.example.com/api). For client-side routing on Vercel, add a rewrite so all paths serve index.html:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```
