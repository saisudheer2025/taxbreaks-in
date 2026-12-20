# CMA-OS — Implementation Plan (Research-Backed PRD)

**Branch:** `cma-pms`
**Date:** 2026-12-20
**Target:** Practicing CMA firms & ₹35Cr+ manufacturing CFOs (India)
**Stack:** Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript, Tailwind v4, Zod v4, Vitest, Supabase (Postgres + RLS), FastAPI (Python parsing), Resend, WhatsApp Business API
**Monorepo:** `apps/cma-os/` shares infra with `taxbreaks.in` root
**Status:** Weeks 1–6 complete + Client Portal done; Week 7–8 (TB ingestion + CRA-1 mapping) in progress

---

## Verified Regulatory Facts (from ICMAI / MCA / India Code research)

| Item | Rule / Section | Detail |
|---|---|---|
| Cost records applicability | Rule 3, Companies (Cost Records & Audit) Rules 2014 | Covered sectors (Table A regulated / Table B non-regulated), overall turnover ₹35Cr+ in preceding FY. MSME excluded. |
| Cost audit applicability | Rule 4 | Table A: ₹50Cr+ overall + ₹25Cr+ covered product. Table B: ₹100Cr+ overall + ₹35Cr+ covered product. Both limbs must pass. |
| Cost records format | Rule 5 | Form CRA-1, maintained through the year per product/service. |
| Auditor appointment | Rule 6(1) | Board appoints cost auditor within 180 days of FY commencement. |
| CRA-2 filing | Rule 6(2) | Within 30 days of Board meeting OR 180 days of FY start, whichever earlier. (~27 Sep for 31 Mar year-end.) |
| CRA-3 report | Rule 6 | Cost auditor submits to Board within 180 days of FY close. (~27 Sep.) |
| CRA-4 MCA filing | Rule 6(6) | Company files within 30 days of receiving CRA-3, in XBRL via Costing Taxonomy. (~27 Oct.) |
| MCA V3 forms | G.S.R. 361(E) 30 May 2025 | Revised CRA-2/CRA-4 effective 14 July 2025. |
| XBRL validation | MCA Costing Taxonomy | Separate validation tool; no extensions to core taxonomy. |
| CAS standards | ICMAI CASB | CAS-1 to CAS-25; CAS-25 (inventory valuation) effective 12 Feb 2026. Key audit CAS: 3 (overheads), 8 (utilities), 25 (inventory). |
| Penalties | Sec 148 / Rules | ₹5L–₹25L fine + ₹500/day continuing default. |

---

## Gap Analysis (Market Research)

**Existing players:** PracticeStacks (CMA proposals/deadlines), MyPract/ICAI PMS/Zoho Practice/KDK (CA-focused PMS), Webtel/TaxPro (Cost XBRL filing), Chartrd/ATOM (CA PMS with reconciliation).

**The gap:** No dedicated **CMA cost audit automation OS** that combines PBC document chasing, Trial Balance → CRA-1 mapping, CAS validation, Financial-vs-Cost reconciliation, and CRA-3/CRA-4 export in one multi-tenant SaaS. CMA workflows are trapped in Excel/WhatsApp/legacy desktop XBRL tools.

---

## Architecture Decision

House CMA-OS in `apps/cma-os/` inside the monorepo. It does NOT depend on `@tax-engine/core` (that's income tax); CMA-OS is cost accounting / cost audit domain. It shares the Next.js 16.5.1 + Supabase + Tailwind v4 + Zod v4 + Vitest stack.

```
apps/cma-os/
├── src/
│   ├── app/                 → App Router (see route map below)
│   ├── components/          → UI components
│   ├── lib/                 → supabase client, pii-masking, tally-parser, cas-validator, reconciler
│   ├── services/            → FastAPI client for TB parsing, WhatsApp, Resend, S3
│   └── skills/              → deterministic CMA skills (cra1-mapping, cas-validator, reconciler)
├── supabase/migrations/     → 001_cma_core.sql + later
├── package.json
├── next.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

Backend parsing (Tally Excel/XML) via FastAPI microservice invoked from Next.js server actions/routes.

---

## Database Schema (Supabase, `001_cma_core.sql`)

Every table: `tenant_id UUID NOT NULL`, RLS enabled, deny-by-default. Server routes use `SERVICE_ROLE_KEY`.

```sql
-- tenants (firms)
-- clients (CIN, GSTIN, PAN, sector_table, prev_fy_turnover_cr, board_meeting_date, cost_audit_applicable, cra1_applicable)
-- compliance_tasks (CRA-2/3/4, GST, DSC; status pipeline; udin; srn_number)
-- pbc_requests (doc_category, magic_token, file_url, status)
-- tb_lines (ledger_name, erp_group, debit, credit, mapped_cra1_head, mapping_confidence)
-- mapping_rules (ledger_pattern, target_cra1_head, allocation_driver)  -- rule memory YoY
-- reconciliations (cost_profit, financial_profit, add_non_cost_incomes, ..., unreconciled_diff)
-- dsc_tracking (expiry_date, alerts_sent)
-- udin_log (udin, form_type, filed_date, document_hash)
-- invoices (amount, status, upi_link, paid_at)
-- audit_log (actor, action, target_type, target_id, metadata)
```

---

## Route Map

| Route | Purpose |
|---|---|
| `/` | Landing / login |
| `/dashboard` | Partner command: overdue/upcoming CRA-2/3/4/GST, DSC alerts, staff workload, unbilled |
| `/clients` | Client master list + applicability badges |
| `/clients/[id]` | Client detail: profile, tasks, PBC, TB, reconciliation, invoices |
| `/clients/[id]/portal` | Client-facing document request & upload portal (magic link) |
| `/clients/[id]/pbc` | Staff PBC request management (create/edit requests, magic token) |
| `/clients/[id]/tb` | TB-to-CRA-1 mapper (split table + bulk tag) |
| `/clients/[id]/reconcile` | Financial vs Cost bridge + CAS-3/8/25 flags |
| `/calendar` | Statutory calendar: CRA-2/3/4 + GST deadlines |
| `/tasks` | Staff Kanban (Pending→In Progress→Review→Filed→Billed) |
| `/billing` | Invoices, UPI links, fee tracking |
| `/settings/dsc` | DSC expiry tracking + alerts |
| `/settings/udit` | UDIN/SRN log |
| `/export/cra3/[id]` | CRA-3 draft PDF/Excel export |

---

## Core Domain Logic

### 3-Tier TB → CRA-1 Mapping
1. **Tier 1 (Rule Memory):** Exact ledger_name match from `mapping_rules` for the client (~80% in Year 2+).
2. **Tier 2 (Keyword Heuristics):** Materials→CRA1_MATERIAL, Employee→CRA1_EMPLOYEE, Utilities→CRA1_UTILITIES, Overheads→CRA1_OVERHEAD, Non-cost items (interest, penalty, donation, CSR, dividend)→NON_COST_ITEM.
3. **Tier 3 (Unmapped Queue):** Bulk-tag UI; saves to `mapping_rules`.

### CAS Validator Flags
- **CAS-3:** Overhead pool allocated via flat % of material cost instead of Machine/Labor Hours/Production Volume.
- **CAS-8:** Utility cost >5% of total cost without sub-meter/unit distribution.
- **CAS-25:** Scrap/by-product netted against raw material without separate quantity tracking; closing stock diff vs Financial P&L without reconciliation.

### Reconciliation Gate
`Financial Profit = Cost Profit + Non-Cost Incomes - Non-Cost Expenses ± Over/Under-absorbed Overheads ± Inventory Valuation Diff`
CRA-3 finalization blocked if `|diff| > 0`.

---

## 12-Week Roadmap (Solo Founder, ~16 hrs/week)

| Weeks | Milestone | Status |
|---|---|---|
| 1–2 | Foundation & Auth: Next.js scaffold, Supabase RLS schema, Client Master CRUD, auto CRA-1/Cost Audit applicability | ✅ Done |
| 3–4 | Statutory Calendar: auto CRA-2/3/4 & GST tasks, staff Kanban, DSC expiry alerts | ✅ Done |
| 5–6 | PBC Portal: magic-link upload, encrypted S3 Mumbai storage, WhatsApp reminders | ✅ Done (+ Client Portal dashboard) |
| 7–8 | Tally/TB ingestion + 3-tier CRA-1 mapping + bulk-tag UI + rule memory | 🔄 In Progress |
| 9–10 | Reconciliation & CAS validator + maker-checker review | ⬜ Pending |
| 11–12 | CRA-3 export (PDF/Excel), UDIN log, GST invoice generator, pilot onboarding | ⬜ Pending |

---

## Immediate Next Step

Starting **Week 7–8**: Tally/TB ingestion (`tb.ts`, `tb-mapping.ts`, API route `/api/v1/tb/upload`), 3-tier CRA-1 mapping engine, bulk-tag UI, and rule memory persistence in `mapping_rules` table.
