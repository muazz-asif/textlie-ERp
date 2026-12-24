# Textile ERP

A modern, web-based enterprise resource planning system built for Pakistani textile manufacturers and trading businesses. It brings finance, inventory, procurement, sales, production, quality, reporting, and company administration into one workspace.

The project defaults to PKR and the `Asia/Karachi` timezone. It is designed around configurable business rules instead of hard-coded tax rates or accounting assumptions.

## Why This Project Matters

Textile businesses commonly manage disconnected records across spreadsheets, vouchers, ledgers, store registers, and production sheets. This ERP aims to provide one clear system of record with:

- Traceable purchases, stock movements, sales, vouchers, and journals
- Role-aware dashboards and module-specific working screens
- Central and contextual reporting
- Pakistan-friendly currency and timezone defaults
- Configurable companies, warehouses, units, costing, and enabled modules
- A foundation for Supabase authentication, authorization, and PostgreSQL row-level security

This README is the starting point for developers, reviewers, partners, and potential contributors. It explains what the application contains, how to run it locally, and which parts are demonstration functionality versus production-ready infrastructure.

## Project Status

This repository contains a working Next.js application shell and a local demonstration mode. Many modules are implemented as interactive screens backed by an in-memory demo store.

Use the demo mode to learn the interface and workflow. Apply the Supabase migrations only in a development database, validate the authentication and row-level security policies, and have accounting or tax rules reviewed before using the system for real financial records.

## Main Modules

| Area | Available workspace |
|------|---------------------|
| Dashboard | Business overview and module navigation |
| Company | Company profile and settings |
| Users | User and role administration |
| Finance | Accounts, journals, vouchers, and statements |
| Inventory | Items, warehouses, and stock |
| Procurement | Suppliers, purchase orders, and goods receipts |
| Sales | Customers, sales orders, and invoices |
| Production | Bills of materials and production orders |
| Quality | Incoming, in-process, and final inspections |
| Reporting | Central report catalogue |
| Audit | Sensitive-operation history |

## Learn the Codebase

If you are new to the codebase, this is a useful order:

1. Read `AGENTS.md` for product goals, architecture rules, security expectations, and business constraints.
2. Review `package.json` to see the framework, dependencies, and available commands.
3. Start the app in demo mode and explore the dashboard and module pages.
4. Follow a feature from its route under `src/app/(dashboard)/` into its domain logic under `src/features/` and shared components under `src/components/`.
5. Read the relevant SQL files in `supabase/migrations/` to understand the database schema and access policies.
6. Run the tests under `src/features/`, `src/lib/`, and `tests/` before changing behavior.

## Technology Stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS, with shared UI and layout components in `src/components/`
- Supabase for PostgreSQL, authentication, and row-level security
- SQL schema migrations in `supabase/migrations/`
- Vitest for unit tests and Playwright for end-to-end tests

### Important directories

| Path | What it contains |
|------|------------------|
| `src/app/` | Routes and page layouts |
| `src/features/` | Feature and business logic, including tests |
| `src/components/` | Shared layout, UI, and page components |
| `src/lib/` | Authentication, Supabase clients, formatting, and utilities |
| `src/types/` | Shared TypeScript types |
| `supabase/migrations/` | Database schema and policy changes, in order |
| `tests/e2e/` | Browser-level application tests |

## Run Locally

Requirements: Node.js and npm. From the project directory:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With Supabase credentials absent, the app uses its local demo mode. Demo sign-in:

- Email: `owner@demo.local`
- Password: `demo1234`

In PowerShell, copy the environment template before configuring services:

```powershell
Copy-Item .env.example .env.local
```

The template contains placeholders; replace them only with credentials for your own development project. Do not commit `.env.local` or real secrets.

## Supabase Setup

To connect a Supabase development project:

1. Create a Supabase project.
2. Apply the SQL migrations in `supabase/migrations/` in numeric order.
3. Set the project values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

4. Restart the development server and verify authentication and company access.

The service-role key is privileged and must remain server-side. Never expose it in browser code or commit it. Supabase mode is selected when the URL and anon key are configured; the service-role key is not a browser credential.

## Useful Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the development server |
| `npm run lint` | Run the configured lint command |
| `npm run typecheck` | Check TypeScript types |
| `npm run test` | Run Vitest tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run build` | Create a production build |

Playwright browsers may need to be installed once with `npx playwright install`.

## Product Areas

The routes are organized around a foundation and the main ERP workflows: company onboarding and settings; customers, suppliers, items, and warehouses; finance; inventory and procurement; sales; production and quality; and reporting. This describes the application’s organization, not a guarantee that every workflow is production-ready. Check the relevant page, feature logic, tests, and migrations before relying on a capability.

## Important Safety Notes

- Demo mode is for local exploration and is not a production database. Its in-memory data is not durable.
- Do not use real customer, employee, financial, or factory data in demo mode.
- Configure authorization and Supabase row-level security before using real company data.
- Do not assume tax rates, statutory reporting, costing policies, or approval rules; confirm them with the business and its qualified advisers.
- Review migrations and test results before deploying changes.

## Project Defaults

- Currency: PKR
- Timezone: `Asia/Karachi`
- Textile processes such as weaving and dyeing are intended to be configurable by company.
