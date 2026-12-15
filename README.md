# Rubavu District JADF Icyerekezo & PSF Unified Portal

Unified full-stack platform combining the **JADF Icyerekezo Reporting Application** and the **Rubavu-PSF Member Management & Contributions** portal.

## Modules

1. **Public Executive Overview Portal (`/`)** — Non-PII transparency dashboard showing active JADF partners, partner types (`LNNGO`, `INGO`, `FBO`, `COMPANY`, `COOPERATIVE`, `PSF`, `OTHERS`), cluster allocations (`ECONOMIC`, `SOCIAL`, `GOVERNANCE`), coverage across all 12 Rubavu Imirenge, District Imihigo progress, and aggregate PSF totals.
2. **Command Dashboard (`/dashboard`)** — Operational KPIs, legal/MoU compliance alerts, unlinked Imihigo gap detection, and contribution trend analytics across MTN Mobile Money, Airtel Money, and ATM Card.
3. **JADF Partner Registry (`/partners`)** — Partner organization CRUD with legal personality status/ref, collaboration letter status/ref, cluster, 12-sector Imirenge selector, focal person, email, phone, and annual budget.
4. **Partner Action Plans (`/action-plans`)** — Partner activity plans, quarters, indicators, target vs. achieved auto-progress calculation, and planned vs. spent budgets.
5. **District Action Plan & Imihigo (`/imihigo`)** — Rubavu District performance contracts across Economic, Social, and Governance pillars with Q1–Q4 milestones and linked partner funding summaries.
6. **Linkage Matrix (`/linkage`)** — Explicit many-to-many alignment mapping Partner Action Plans to District Imihigo, highlighting unlinked Imihigo commitments and unlinked partner activities.
7. **Rubavu-PSF Member Directory (`/members`)** — Protected member profiles (`First Name`, `Last Name`, `Email`, `Phone`, `Place of Working`, `Occupation`, sector, category, status, annual dues) with member self-update and Admin/Superadmin management.
8. **Contributions & Payments (`/contributions`)** — Sandbox checkout & pluggable live gateway adapters for **MTN Mobile Money (`*182#`)**, **Airtel Money (`*500#`)**, and **ATM Card (Visa / Mastercard)**. Implements PCI-safe tokenization (stores only opaque token, card brand, and last 4 digits — never stores PAN, CVV, or PINs). Includes downloadable PDF receipts.
9. **Report Production Center (`/reports`)** — Server-generated formatted Excel (`.xlsx`) workbooks (including a 7-sheet Unified Executive Overview) and PDF (`.pdf`) briefings with formula-injection neutralization and print support.
10. **Users, Roles & Permissions Matrix (`/admin/users`)** — Superadmin console managing `superadmin`, `admin`, and `member` accounts, live permission toggles enforced on API routes and PostgreSQL RLS policies, and audit log history.
11. **Gateway Settings (`/settings`)** — Live readiness inspector for Supabase schema isolation and payment adapter environment variables (never exposes secret values).

## Tech Stack

- **Framework**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Database & Auth**: Supabase PostgreSQL (isolated schema `rubavu_psf` with full Row-Level Security) + `@supabase/ssr`
- **Charts & Exports**: Recharts, ExcelJS (`.xlsx`), jsPDF + jspdf-autotable (`.pdf`), Lucide icons, Zod validation
- **Payments**: Pluggable adapter layer (`src/lib/payments/`) — Simulated Sandbox active by default; ready for MTN MoMo Collection API, Airtel Money OpenAPI, and hosted card checkout (`PAYMENT_MODE=live`)

## Environment Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

- **Production / Live Supabase**: Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_SCHEMA=rubavu_psf`, and `NEXT_PUBLIC_DEMO_MODE=false`.
- **Offline Local Preview**: Set `NEXT_PUBLIC_DEMO_MODE=true` to explore all roles with the in-memory seeded Rubavu dataset.

## Local Commands

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## Security Notes

- All tables in `rubavu_psf` enable PostgreSQL **Row-Level Security (RLS)**; member PII and contributions are never readable anonymously.
- A `BEFORE UPDATE` trigger prevents non-staff members from altering `membership_status`, `annual_dues`, `partner_id`, or `email`.
- Raw card PAN, CVV, and Mobile Money PINs are never persisted or logged.
- Live webhook endpoints (`/api/payments/webhook/[provider]`) verify HMAC-SHA256 signatures via `crypto.timingSafeEqual`.
