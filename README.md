# AfriQuote SaaS — Frontend (Session 3)

React frontend foundation for AfriQuote, built with **Vite + React 18 + React
Router 6 + Axios + Tailwind CSS**, using the **Context API** for auth, theme, and
toasts.

This is **Session 3 of a 4-session rewrite**. It delivers the frontend skeleton:
authentication flows, protected/role-based routing, the responsive dashboard
shell, and both live dashboards wired to the Session 1–2 API. The individual
feature screens (quotes table, invoice editor, pipeline board, etc.) are built
out in Session 4 — they currently render an honest placeholder.

## Tech stack

| Concern        | Choice                                   |
|----------------|------------------------------------------|
| Build/dev      | Vite 5                                    |
| UI             | React 18, Tailwind CSS 3 (dark mode)      |
| Routing        | React Router 6 (data routers, guards)     |
| HTTP           | Axios (interceptors for auth + errors)    |
| State          | Context API (Auth, Theme, Toast)          |
| Charts         | Recharts                                  |
| Icons          | lucide-react                              |

## Setup

```bash
cd client
cp .env.example .env          # optional; blank uses the Vite dev proxy
npm install
npm run dev                   # http://localhost:5173
```

The dev server proxies `/api/*` to `http://localhost:4000` (the Express backend),
so run the backend (`cd ../server && npm run dev`) alongside it. For production,
set `VITE_API_BASE_URL` to the deployed API origin and run `npm run build`.

Log in with the seeded accounts (see `../server/README.md`):
- Super Admin → lands on `/super-admin`
- Admin (`demo@afriquote.africa` / `DemoPass123!`) → lands on `/app`

## Architecture

```
client/src/
├── main.jsx              # entry — wraps app in Error/Theme/Toast/Auth providers
├── App.jsx               # all routes + role-based redirect
├── api/
│   ├── client.js         # axios instance, token store, 401 auto-logout
│   └── services.js       # grouped endpoint wrappers
├── context/              # AuthContext, ThemeContext, ToastContext
├── routes/guards.jsx     # ProtectedRoute, RoleRoute, PublicOnlyRoute
├── layouts/              # DashboardLayout (sidebar+topbar), AuthShell
├── pages/                # Login, Register, password, dashboards, settings, 404
├── components/           # ui primitives, ErrorBoundary
├── hooks/useFetch.js     # declarative data loading
└── utils/format.js       # currency/date formatting
```

## What's implemented

- **Auth flows**: login, register (with country→currency), forgot/reset password.
  Tokens persist in `localStorage`; the app restores the session on reload via
  `/api/auth/me`. A 401 anywhere auto-logs-out and redirects to `/login`.
- **Routing & guards**: protected routes, role separation (admin vs super admin),
  public-only routes (authed users bounce to their dashboard), role-based root
  redirect, and a 404.
- **Dashboard shell**: responsive collapsible sidebar, sticky topbar, dark/light
  toggle, distinct nav for each role.
- **Admin dashboard**: live quote/invoice/cashflow/pipeline/site metrics, a
  pipeline funnel bar chart, and an overdue-invoice list — all from
  `GET /api/dashboard`.
- **Super admin dashboard**: platform stats, MRR, a revenue-by-plan donut, and
  14-day expiry alerts from `GET /api/super-admin/*`.
- **Settings**: profile edit (name/password) and theme toggle — fully working.
- **Cross-cutting**: toast notifications, error boundary, loading states,
  form validation, AfriQuote brand styling (green, Instrument Serif headings).

## What's next (Session 4)

✅ **Complete.** All feature pages are built: quotes (with line-item builder and
live VAT totals), invoices (payment recording), proposals (Kanban pipeline board),
contracts (create + send + e-signing link), sites, time tracking (live timer),
tax centre (VAT/WHT calculators + deadlines), cash flow (forecast chart + health
score + expenses), client management, the super-admin company/admin/plan
management tables, and a public contract-signing page. See `../DEPLOYMENT.md`.
