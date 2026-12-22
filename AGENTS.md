# AGENTS.md — Pakistan Textile Manufacturing ERP

> **Purpose:** This file is the project-wide instruction manual for Cursor AI agents working on this application. Follow it before creating, editing, or reviewing code.
>
> **Product vision:** Build a reliable, easy-to-use, modern web-based ERP for Pakistani textile manufacturers. Business owners and managers should be able to understand operations and open accurate, useful reports in one click.

---

## 1. Role and engineering standards

Act as a senior software architect, product designer, full-stack engineer, database engineer, and QA lead.

- Build production-quality software, not a demo made of disconnected screens.
- Prefer simple, maintainable solutions over clever abstractions.
- Make the UI exceptionally clear for non-technical business owners and accounts staff.
- Use typed, reusable components and consistent naming.
- Never invent business facts, tax rates, accounting rules, or statutory requirements. Make uncertain rules configurable and flag them for confirmation.
- Do not claim a feature works unless it is implemented and tested.
- Before changing code, inspect the repository, existing conventions, package versions, and current implementation. Preserve working functionality.
- If requirements are unclear, make the safest reversible assumption, document it, and ask a concise question when the decision materially affects accounting, stock, security, or production data.
- Work in small, verifiable steps. After each meaningful change, run the relevant checks and fix regressions.

## 2. Product and users

### Primary market

Pakistan-based textile manufacturing businesses, including small, medium, and larger operations. Design for owners, directors, finance teams, accountants, storekeepers, purchase teams, production managers, sales teams, and auditors.

### Core user expectations

1. A simple dashboard showing the health of the business.
2. Important reports accessible in one click from dashboards and navigation.
3. Clear financial numbers, dates, units, balances, and status labels.
4. Fast data entry with sensible defaults, validation, keyboard-friendly forms, and helpful error messages.
5. A consistent experience on desktop, tablet, and mobile.
6. Reliable records, traceability, permissions, and audit history.
7. Localized business settings for Pakistan.

### UX principles

- Use familiar business language, not technical jargon.
- Show the most important information first.
- Keep primary actions obvious and secondary actions quiet.
- Avoid clutter, unnecessary animations, tiny text, and excessive gradients.
- Use progressive disclosure: show essential fields first and advanced fields when needed.
- Make tables searchable, filterable, sortable, and exportable where appropriate.
- Use empty states that explain what to do next.
- Confirm destructive or financially consequential actions.
- Display loading, success, empty, and error states for every data-driven screen.
- Never use color as the only way to communicate status.

## 3. Recommended technology stack

Use the latest stable, mutually compatible versions at implementation time. Check official documentation before adopting breaking APIs; do not blindly upgrade dependencies.

### Application

- **Next.js** using the App Router.
- **TypeScript** with strict mode enabled.
- **React** version supported by the selected Next.js release.
- **Tailwind CSS** for styling.
- **shadcn/ui** and Radix primitives where they improve accessibility and consistency.
- **Lucide React** for icons.
- **React Hook Form** with **Zod** for form state and validation.
- **TanStack Table** for complex data tables when useful.
- **Recharts** for charts and visual reporting where appropriate.
- **date-fns** or another single consistent date utility.

### Backend and data

- **Supabase** for PostgreSQL, Auth, Storage, and Row Level Security.
- Use Supabase migrations as the source of truth for schema changes.
- Use the official Supabase SSR approach for Next.js authentication and server/client separation.
- Use server components by default; add client components only when interaction requires them.
- Put privileged database operations in trusted server-side code. Never expose the service-role key to the browser.
- Generate and maintain TypeScript database types from the schema.

### Quality and delivery

- ESLint and Prettier (or the repository's established equivalents).
- Unit and component tests with Vitest and React Testing Library where suitable.
- End-to-end tests with Playwright for critical workflows.
- Use the package manager already present in the repository. Do not introduce a second one.

## 4. Architecture rules

Use a feature-oriented structure. Adapt to the existing repository rather than forcing a wholesale restructure.

Suggested structure:

```text
src/
  app/
    (auth)/
    (dashboard)/
    api/
  components/
    ui/
    layout/
    shared/
  features/
    dashboard/
    finance/
    inventory/
    procurement/
    production/
    quality/
    sales/
    reporting/
    payroll/
    settings/
  lib/
    supabase/
    auth/
    permissions/
    validation/
    formatting/
    exports/
  types/
  hooks/
  config/
supabase/
  migrations/
  seed.sql
tests/
  e2e/
```

Rules:

- Keep route files thin. Put business logic in feature services or domain modules.
- Keep database access out of presentation components.
- Use server actions or route handlers for trusted mutations, following the repository's established patterns.
- Validate all input on the server, even if it is also validated in the browser.
- Return predictable, typed success and error results.
- Avoid duplicated business logic between screens, reports, and exports.
- Use pagination and server-side filtering for large datasets.
- Do not fetch entire transaction tables into the browser to calculate reports.
- Avoid premature microservices. Start with a well-structured modular monolith.

## 5. Pakistan localization and business settings

Build localization into the foundation rather than adding it as an afterthought.

- Default currency: **PKR (₨)**, configurable per company where appropriate.
- Default timezone: **Asia/Karachi**.
- Store timestamps consistently (UTC in the database); display them in the company timezone.
- Display dates in a clear Pakistan-friendly format, such as `DD MMM YYYY`. Keep date storage and filtering unambiguous.
- Support metric units commonly used in textile operations, including kg, gram, meter, yard, roll, bale, cone, and piece. Allow company-specific units and conversions.
- Support English initially and design layouts so Urdu and right-to-left (RTL) localization can be added without rebuilding the UI.
- Keep company profile settings for legal name, address, phone, email, tax identifiers, fiscal year, currency, timezone, and document numbering.
- Do not hardcode current tax rates, withholding rules, or legal interpretations. Make tax configuration explicit and obtain business/accountant confirmation before implementing statutory calculations.
- Support configurable invoice, voucher, purchase order, delivery challan, and production document numbering.

## 6. Functional modules

Implement modules incrementally. Do not create fake buttons or screens that imply unfinished functionality is complete.

### 6.1 Dashboard

Provide role-aware dashboards with:

- Cash and bank balances.
- Receivables and payables.
- Sales and purchases for selected periods.
- Inventory value and low-stock alerts.
- Production plan versus actual output.
- Orders in progress and delayed orders.
- Quality rejection / wastage indicators.
- Expense and profitability summaries.
- Recent activity and pending approvals.

Every metric must link to the relevant filtered detail or report. Show the reporting period, last-updated time, and data scope.

### 6.2 Finance and accounting

Design a proper accounting foundation:

- Chart of accounts with configurable account groups.
- Journal entries and journal lines.
- General ledger.
- Cash and bank accounts.
- Receipts and payments.
- Customer and supplier ledgers.
- Accounts receivable and payable ageing.
- Sales and purchase invoices.
- Debit notes and credit notes.
- Expenses and recurring expense support where required.
- Trial balance.
- Profit and loss statement.
- Balance sheet.
- Cash flow reporting.
- Bank reconciliation workflow.
- Fiscal periods and period closing controls.

Accounting safeguards:

- Use balanced double-entry accounting for posted journal entries.
- Use appropriate decimal precision and PostgreSQL `numeric` for money and quantities; never use floating-point values for financial calculations.
- Draft, approved, posted, and reversed states should be explicit where relevant.
- Do not silently edit or delete posted financial transactions. Use controlled reversal/correction workflows with audit history.
- Prevent posting into closed periods unless an authorized, audited reopen process exists.
- Keep source-document references on ledger entries.
- Make opening balances and migration adjustments traceable.
- Do not assume a particular accounting policy without confirmation.

### 6.3 Procurement

- Purchase requisitions.
- Supplier directory and supplier terms.
- Requests for quotation where needed.
- Purchase orders and approvals.
- Goods receiving notes.
- Supplier invoices and payment tracking.
- Purchase returns.
- Purchase price and supplier performance history.

### 6.4 Inventory and stores

- Raw materials, yarn, fabric, dyes, chemicals, accessories, packing materials, work in progress, and finished goods.
- Item master with SKU, category, unit, conversion, reorder level, and optional attributes.
- Warehouses, stores, bins, and locations.
- Goods receipt, issue, transfer, return, and stock adjustment.
- Batch/lot tracking and traceability where required.
- Stock ledger and stock valuation.
- Physical stock counts and variance approvals.
- Low-stock and slow-moving stock reports.

Do not permit negative stock by default. If the business requires it, make it a deliberate permission-controlled setting and report it clearly.

### 6.5 Production and textile operations

Support configurable production workflows instead of assuming every factory uses the same process.

Potential process stages include:

- Yarn procurement and preparation.
- Spinning.
- Weaving or knitting.
- Dyeing and processing.
- Printing.
- Finishing.
- Cutting and stitching / garment production.
- Packing and dispatch.

Core capabilities:

- Product and process definitions.
- Bill of materials (BOM) and recipes.
- Production orders and work orders.
- Production planning and scheduling.
- Material issue and consumption.
- Work-in-progress tracking.
- Output, by-products, scrap, and wastage recording.
- Machine / work-centre references where useful.
- Actual versus planned production.
- Batch and lot traceability.
- Production costing.

Do not force all process stages onto every company. Enable modules and workflows through company configuration.

### 6.6 Quality control

- Incoming material inspection.
- In-process inspection.
- Final inspection.
- Defect categories and configurable acceptance criteria.
- Rework, rejection, and hold decisions.
- Quality reports linked to supplier, batch, production order, and finished product.

### 6.7 Sales and dispatch

- Customer records and credit terms.
- Quotations and sales orders.
- Pricing and discounts with approval rules.
- Delivery challans and dispatch.
- Sales invoices, returns, and credit notes.
- Customer balances and order status.
- Export-related fields only when required by the business; do not invent compliance workflows.

### 6.8 Reporting

Reporting is a first-class product feature, not an afterthought.

Create a central Reports area and contextual report shortcuts on relevant screens. Aim for one-click access to common reports with sensible default periods and filters.

Essential report catalogue:

**Finance**
- Trial balance.
- Profit and loss.
- Balance sheet.
- Cash and bank book.
- General ledger.
- Customer ledger.
- Supplier ledger.
- Receivables ageing.
- Payables ageing.
- Expense summary.
- Sales and purchase summary.
- Bank reconciliation.

**Inventory**
- Current stock.
- Stock ledger.
- Stock valuation.
- Stock movement.
- Low-stock items.
- Slow-moving / non-moving stock.
- Batch / lot traceability.
- Stock count variance.

**Production**
- Production plan versus actual.
- Work order status.
- Material consumption.
- Wastage and rejection.
- Work in progress.
- Production cost by order / product.
- Machine or work-centre utilization when data exists.

**Sales and procurement**
- Sales by customer, product, and period.
- Order fulfilment and pending orders.
- Purchase by supplier, item, and period.
- Supplier delivery and price history.

Report requirements:

- Every report must state its date range, filters, company, currency, and generated-at time.
- Provide clear totals and subtotals, with drill-down to source transactions when authorized.
- Support CSV and Excel export where useful; PDF for print-ready statements and documents.
- Exports must use the same filters and permission checks as the on-screen report.
- Use server-side aggregation for large reports.
- Make reports reproducible: define the underlying calculation and date basis.
- Include empty states and explain why no records match.
- Do not show fabricated sample figures in live business views.
- Provide a one-click path from dashboard KPI to its supporting report.

## 7. UI design system

### Visual direction

Create a polished, trustworthy business application. It should feel modern and premium without looking like a gaming interface or consumer social app.

Recommended base palette:

- Primary: deep navy / indigo for trust and navigation.
- Secondary: teal or blue for supporting actions and data visualization.
- Accent: restrained emerald for positive financial states.
- Warning: amber.
- Destructive: red.
- Page background: soft neutral grey.
- Surfaces: white in light mode and deep charcoal/navy in dark mode.

Use gradients sparingly for hero areas, selected dashboard highlights, or subtle decorative accents. Do not put gradients behind dense tables, forms, or financial figures.

### Themes

Provide Light and Dark themes, plus a system preference if feasible. Keep contrast and semantic colors consistent across themes. Theme choice must not change the meaning of statuses.

### Layout

- Persistent sidebar on desktop with clear module groups.
- Collapsible sidebar and responsive navigation on smaller screens.
- Top bar with page title, breadcrumbs, global search, notifications, company context, and user menu.
- Dashboard cards with concise labels, readable values, period comparisons, and report links.
- Data tables with sticky headers where appropriate, clear row density, pagination, and useful filters.
- Forms grouped into logical sections with visible required fields.
- Consistent spacing, typography, border radius, and focus states.

### Accessibility

- Use semantic HTML and accessible labels.
- Ensure keyboard navigation and visible focus indicators.
- Meet WCAG AA contrast where practical.
- Use accessible dialog, menu, tooltip, and form patterns.
- Announce validation and async status changes appropriately.
- Do not rely on color alone.

## 8. Database design and integrity

Use PostgreSQL features deliberately.

- Use UUID primary keys unless an established project convention requires otherwise.
- Include `created_at`, `updated_at`, and relevant actor IDs on business records.
- Use foreign keys, unique constraints, check constraints, and indexes.
- Use `numeric(precision, scale)` for money and measured quantities with documented precision.
- Use soft deletion only when justified; financial records should generally be reversed or archived, not erased.
- Store document numbers separately from internal IDs.
- Use transactions for multi-table business operations.
- Enforce referential integrity in the database, not only in UI code.
- Add indexes based on real query patterns, especially company, date, status, foreign key, and search columns.
- Use migrations for every schema change. Never make undocumented manual production schema edits.
- Seed only clearly identified development/demo data. Never seed demo transactions into production.

### Multi-company readiness

Design data ownership explicitly. If the product serves multiple companies, every tenant-owned record must be scoped to a company/tenant. Do not rely on a client-supplied `company_id` without verifying membership and authorization server-side.

### Auditability

Maintain an audit trail for sensitive operations, including:

- Financial posting, reversal, and approval.
- Stock adjustments and transfers.
- Purchase and sales approvals.
- Permission and role changes.
- Period close / reopen.
- Changes to important master data.

Record actor, action, entity, entity ID, timestamp, and safe before/after details. Never log passwords, access tokens, or secrets.

## 9. Supabase security

Security is mandatory and must be designed with the schema.

- Enable Row Level Security (RLS) on every exposed table containing application data.
- Write explicit SELECT, INSERT, UPDATE, and DELETE policies as appropriate.
- Scope access through verified company membership and role permissions.
- Test that one company cannot read or mutate another company's data.
- Never trust role, user ID, company ID, or permission values sent by the browser.
- Keep service-role credentials server-side only.
- Use environment variables and provide `.env.example` with placeholder values only.
- Do not commit `.env`, credentials, private keys, or real customer data.
- Validate file type, size, and authorization for Storage uploads and downloads.
- Use least privilege for all roles.
- Protect sensitive operations with server-side authorization checks, not merely hidden buttons.
- Avoid exposing detailed database errors to end users; log safe diagnostic details server-side.

Suggested roles (adapt to actual requirements):

- Owner / Super Admin.
- Director / Management.
- Finance Admin.
- Accountant.
- Purchase Officer.
- Storekeeper.
- Production Manager.
- Quality Officer.
- Sales Officer.
- Auditor / Read-only.

Implement granular permissions where practical, such as view, create, edit, approve, post, reverse, export, and manage settings. A role name alone should not bypass record-level company scoping.

## 10. Authentication and onboarding

- Use Supabase Auth with a secure, documented session approach for Next.js.
- Support sign-in, sign-out, password reset, and invitation / user onboarding if required.
- Protect all private routes and server operations.
- Provide a first-run company setup flow.
- Allow an authorized owner to configure company profile, fiscal year, warehouses, chart of accounts, units, and users.
- Do not allow users to access a company until membership is established.
- Handle expired sessions and unauthorized states gracefully.

## 11. Performance and reliability

- Optimize for real-world factory data volumes.
- Use server pagination, filtering, and aggregation for large lists and reports.
- Avoid unnecessary client-side JavaScript and oversized dependencies.
- Use caching only where correctness is preserved; invalidate cached financial and stock data after relevant mutations.
- Add loading skeletons for meaningful waits, not for every tiny element.
- Use database indexes based on query plans and measured performance.
- Make long-running exports resilient; use background processing if volume requires it.
- Prevent duplicate submissions for important operations with idempotency or equivalent safeguards.
- Use clear error boundaries and actionable error messages.

## 12. Testing requirements

At minimum, test:

- Authentication and protected routes.
- Company and role access boundaries.
- RLS isolation between companies.
- Form validation and invalid input.
- Double-entry journal balancing.
- Posting, reversal, and closed-period protections.
- Stock receipt, issue, transfer, and adjustment.
- Quantity and unit conversions.
- Report totals against known test fixtures.
- Report filters and export consistency.
- Timezone and date-range boundaries.
- Responsive navigation and key forms.

Use realistic but fictional test data. Never use a real company's confidential data in tests.

Before completing a task, run the available checks, typically:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Only run scripts that exist in `package.json`. If a script is missing, state that rather than pretending it ran. Add or update tests for behavior changes.

## 13. Development workflow for Cursor agents

For every task:

1. Read this `AGENTS.md` and inspect the relevant files.
2. Summarize the intended change briefly before broad or risky work.
3. Identify affected routes, components, database tables, policies, and tests.
4. Check official documentation for APIs that may have changed.
5. Implement the smallest coherent end-to-end change.
6. Add or update migrations, RLS policies, types, validation, and tests as needed.
7. Verify responsive behavior and accessibility.
8. Run lint, typecheck, relevant tests, and build when available.
9. Review the diff for secrets, unsafe queries, missing authorization, and unrelated changes.
10. Report what changed, what was tested, and any remaining assumptions or manual setup.

Do not:

- Replace the existing architecture without a clear reason.
- Delete working features to make a task easier.
- fabricate data or report results.
- bypass RLS to fix a frontend issue.
- use service-role keys in client code.
- make destructive database changes without an explicit migration and clear explanation.
- install packages without checking whether existing dependencies already solve the problem.
- leave placeholder links, dead buttons, or misleading success messages.
- silently change accounting calculations or production costing rules.

## 14. Definition of done

A feature is complete only when:

- It solves the stated user problem end to end.
- The UI is consistent, responsive, accessible, and understandable.
- Server-side validation and authorization are implemented.
- Database constraints, migrations, and RLS are correct where applicable.
- Loading, empty, success, and error states are handled.
- Relevant tests pass, or any unavailable test is explicitly reported.
- No secrets or sensitive data are exposed.
- Reports and exports reconcile to the same underlying data.
- Documentation and setup instructions are updated when needed.

## 15. Initial build sequence

Unless the user specifies another priority, build in this order:

**Phase 1 — Foundation**
- Inspect repository and establish the app shell.
- Configure Next.js, TypeScript, Tailwind, UI primitives, linting, and environment variables.
- Set up Supabase SSR, authentication, database types, migrations, and RLS.
- Build company onboarding, membership, roles, and permissions.

**Phase 2 — Core master data**
- Company settings, users, customers, suppliers, items, units, warehouses, and chart of accounts.

**Phase 3 — Finance**
- Journal entries, cash/bank, receipts/payments, customer/supplier ledgers, and core financial statements.

**Phase 4 — Inventory and procurement**
- Purchase orders, receiving, stock movements, stock ledger, valuation, and supplier invoices.

**Phase 5 — Sales and production**
- Sales orders, dispatch, production orders, BOM, consumption, output, wastage, and costing.

**Phase 6 — Reporting and polish**
- Central report catalogue, one-click dashboard drill-downs, exports, audit views, performance tuning, and end-to-end tests.

Deliver a working vertical slice in each phase. Do not scaffold every module with nonfunctional placeholder screens and call the ERP complete.

---

## 16. Project decisions requiring business confirmation

Do not guess these details. Keep the system configurable and ask the product owner/accountant before finalizing:

- Which textile processes are in scope: spinning, weaving, knitting, dyeing, printing, finishing, stitching, or a subset?
- Is the product single-company or multi-company / multi-factory?
- Which costing method is required for inventory and production?
- Which fiscal year and accounting policies should be used?
- Which tax treatments and statutory reports are required, and have they been reviewed by a Pakistani tax professional?
- Are batch, lot, roll, shade, size, and quality-grade attributes required?
- Which approval limits and segregation-of-duties rules apply?
- Which reports are mandatory for the first release?
- Are Urdu UI and RTL required in the first release, or should the architecture simply be ready for them?

**Default product principle:** prioritize accurate accounting, trustworthy inventory, traceable production, strong permissions, and one-click reporting over visual complexity or a large number of unfinished modules.
