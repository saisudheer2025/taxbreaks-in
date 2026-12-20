# Firm OS — Technical Implementation Plan

**Project:** Firm OS — Multi-tenant AI Practice Suite for CA / CMA / CS firms (India)
**Foundation:** `taxbreaks-in` monorepo (Next.js 16.5.1, Turbopack, React 19, TypeScript, Tailwind v4, Zod v4, Vitest, Supabase, Resend, `@tax-engine/core`)
**Status:** Plan only — no files modified yet
**Layers:** System of Record → System of Engagement → System of Intelligence

---

## 1. Repo & Monorepo Topology

### Decision: House Firm OS inside `apps/firm-os/` in the existing monorepo

`@tax-engine/core` lives in `packages/tax-engine/` and is shared by both `taxbreaks-in` (public SEO/acquisition) and `apps/firm-os` (paid B2B SaaS). This avoids duplicating deterministic tax math and keeps one engine source of truth.

### Exact package boundaries

```
taxbreaks.in/ (monorepo root)
├── apps/
│   ├── taxbreaks-in/        → existing Next.js app (public, SEO magnet) — stays at repo root
│   └── firm-os/             → NEW: Next.js 16.5.1 App Router app (B2B SaaS)
│       ├── src/
│       │   ├── app/                 → App Router routes (see Section 4)
│       │   ├── components/          → Firm OS UI (dashboard, vault, calendar, billing)
│       │   ├── lib/                 → supabase client, pii-masking, tally-parser, skills orchestrator
│       │   └── skills/              → NEW deterministic/ai skills (reco, 43B(h), 234A/B/C, etc.)
│       ├── supabase/
│       │   └── migrations/          → 003_firm_os.sql + later migrations
│       ├── package.json
│       ├── next.config.mjs
│       ├── tsconfig.json
│       └── vitest.config.ts
├── packages/
│   └── tax-engine/                → existing @tax-engine/core (unchanged)
│       ├── src/engine.ts, hra.ts, capital-gains.ts, presumptive.ts, etc.
│       └── test/
├── supabase/                      → existing migrations shared by both apps
│   └── migrations/
│       ├── 001_reminders.sql
│       ├── 002_live_automation.sql
│       └── 003_firm_os.sql        → NEW Firm OS tables
├── .agents/skills/                → existing SKILL.md files (shared)
├── scripts/                       → existing build-index, sync-official-feeds, etc.
└── package.json                   → root workspace config (add apps/firm-os as workspace)
```

### `apps/firm-os/package.json` (initial)

```json
{
  "name": "firm-os",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@tax-engine/core": "workspace:*",
    "@vercel/blob": "^2.9.0",
    "ai": "^7.1.8",
    "lucide-react": "^1.90.0",
    "next": "^16.5.1",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.3.5",
    "@types/node": "^24.0.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "eslint": "^9.0.0",
    "eslint-config-next": "^16.5.1",
    "postcss": "^8.5.0",
    "tailwindcss": "^4.3.5",
    "tsx": "^4.20.0",
    "typescript": "^5.9.0",
    "vitest": "^4.0.0"
  }
}
```

### Shared conventions

- Reuse `@tax-engine/core` types (`TaxpayerProfile`, `ComparisonResult`, `TaxBreak`, `CalendarDeadline`, `EntityType`, `DeadlineCode`) — do not redefine.
- Reuse `src/lib/format.ts` helpers (`formatIndiaDate`, `formatInr`, `formatDeadlineSummary`) from the root app via workspace alias or re-export.
- Environment variables are server-only in Firm OS (never `NEXT_PUBLIC_*` for Supabase service role, Resend keys, or agent tokens).
- Follow existing migration naming: `supabase/migrations/003_firm_os.sql`, `004_tally_connector.sql`, etc.

---

## 2. Supabase PostgreSQL Schema & RLS

Migration: `supabase/migrations/003_firm_os.sql` (full SQL provided below). Multi-tenant via `firm_id` on every table. RLS enabled on all tables with default `false` (deny all). Browser uses `anon` key with scoped JWT claims (`firm_id`); server API routes use `SERVICE_ROLE_KEY`.

### Tables

| Table | Purpose | Key Columns |
|---|---|---|
| `firms` | Tenant registry | `id`, `name`, `practice_type` (CA/CMA/CS/mixed), `gstin`, `pan`, `subscription_plan`, `license_packs` |
| `firm_members` | RBAC users | `firm_id`, `email`, `role` (partner/manager/article_staff/client_portal), `supabase_auth_uid`, `is_active` |
| `client_entities` | Client companies/individuals | `firm_id`, `owner_member_id`, `legal_name`, `pan`, `gstin`, `cin_llpin`, `udyam_number`, `entity_type`, `financial_year`, `active_mandates` |
| `entity_masters` | Reusable directors/signatories/banks/NOCs | `client_entity_id`, `master_type` (director/authorized_signatory/bank_account/prev_auditor_noc), `display_name`, `pan`, `aadhaar_masked`, `din_dpinn`, `bank_name`, `account_masked`, `ifsc` |
| `documents` | Client vault intake | `firm_id`, `client_entity_id`, `uploaded_by_member_id`, `original_filename`, `stored_filename`, `file_path`, `file_sha256`, `mime_type`, `size_bytes`, `document_category`, `confidence_score`, `pii_masked`, `extracted_text`, `status` |
| `tasks` | Mandate workflow | `firm_id`, `client_entity_id`, `assigned_member_id`, `mandate_type`, `title`, `status` (Cold→Pending Docs→WIP→Partner Review→Filed→Billed), `due_date`, `checklist` |
| `statutory_calendar` | Per-client due dates | `firm_id`, `client_entity_id`, `mandate_type`, `due_date`, `is_override`, `original_due_date`, `source_ref`, `notified` |
| `invoices` | Billing matrix | `firm_id`, `client_entity_id`, `mandate_type`, `amount_inr`, `status` (unbilled/sent/paid/overdue), `upi_payment_link`, `paid_at`, `due_date` |
| `audit_log` | Immutable who-did-what | `firm_id`, `actor_member_id`, `action`, `target_type`, `target_id`, `metadata`, `created_at` |
| `evidence_hashes` | SHA-256 tamper-proof packs | `firm_id`, `client_entity_id`, `pack_type` (month_end_close/working_paper/itr_ack/gst_reco), `pack_ref_id`, `sha256_hash`, `canonical_payload` |
| `firm_pack_licenses` | Pack entitlements | `firm_id`, `pack_key` (ca_pack/cs_pack/cma_pack), `enabled`, `activated_at` |

### RLS strategy

```sql
-- Example RLS policy on client_entities
CREATE POLICY "Members see own firm data" ON public.client_entities
  FOR SELECT USING (
    firm_id = (coalesce(nullif(current_setting('request.jwt.claims', true)::jsonb->>'firm_id',''),'')::uuid)
  );
```

- Default policy: `USING (false)` / `WITH CHECK (false)` for all tables (deny-by-default).
- Authenticated members: scoped by `firm_id` JWT claim.
- Server routes: bypass RLS via `SERVICE_ROLE_KEY` (never exposed to browser).
- `audit_log` and `evidence_hashes`: SELECT only for partner role; INSERT via server routes only.

---

## 3. Hybrid Privacy & Connector Architecture

### 3.1 PII Masking & DPDP Shield (local, before any LLM call)

PAN: `[A-Z]{5}[0-9]{4}[A-Z]` → `[REDACTED_PAN]`
Aadhaar: `\d{4}\s\d{4}\s\d{4}` → `[REDACTED_AADHAAR]`
Bank account: 9–18 digit runs → `[REDACTED_BANK]`
UPI: `\w+@\w+` → `[REDACTED_UPI]`

Masking runs **in-memory on the client/agent** before text reaches any cloud LLM. Raw PAN/Aadhaar never persisted to Supabase (`aadhaar_masked`, `account_masked` columns store only masked values).

DPDP consent flow:
1. Firm enables DPDP shield → per-client `dpp_consent` boolean + `consent_timestamp` + `erasure_log` entries.
2. One-click erasure: DELETE client entity + cascade documents/tasks/invoices; write erasure record to `audit_log`.
3. All LLM prompts include system instruction: "Do not output PAN, Aadhaar, or bank account numbers."

### 3.2 Tally XML Local Connector (safe hybrid)

**Architecture:** CA desktop runs a lightweight local Node/Python agent (tray app or service). Cloud never touches raw Tally XML.

```
CA Desktop (LAN)                              Cloud Control Plane (Vercel + Supabase)
─────────────────────                         ─────────────────────────────────────
Tally ERP → XML export folder                   Next.js API routes
Local Agent (read-only)                         ├── POST /api/v1/connectors/tally/ingest
• Reads ALLMASTERS/VOUCHER XML                  ├── GET /api/v1/connectors/tally/jobs
• Local PII masking (in-memory)                 └── Supabase (documents, audit_log)
• XML allowlist parsing (XXE-protected)
• POST masked JSON to cloud (agent JWT)
```

**Safety layers:**
1. **Local PII masking before egress** — raw PAN/Aadhaar/bank/UPI never hits the network.
2. **Allowlist XML parsing** — only `ENUMERATION`, `ALLMASTERS`, `VOUCHER`, `LEDGERENTRIES`, `ALLINVENTORY`, `BILLALLOCATIONS`; reject unknown tags, PIs, external entities. Cap 50 MB per batch.
3. **Agent identity** — unique `agent_id` + short-lived JWT signed by firm; cloud verifies `X-Agent-Token`. Optional mTLS.
4. **Read-only exporter** — agent never writes back to Tally; no `eval`/`exec` of Tally content.
5. **Idempotent ingest** — cloud stores `tally_xml_sha256`; duplicates rejected.

**Tally XML → `@tax-engine/core` mapping:**

| Tally Field | Firm OS Mapping | tax-engine usage |
|---|---|---|
| `LEDGERENTRIES[].LEDGERNAME` | Account head | GST tax heads / 43B(h) vendor tags |
| `LEDGERENTRIES[].AMOUNT` | Debit/Credit | Control-total verification |
| `VOUCHER[].DATE` | Transaction date | 15/45-day 43B(h) cutoff tracking |
| `VOUCHER[].VOUCHERNUMBER` | Voucher ref | Duplicate detection |
| `ALLINVENTORY[].STOCKITEMNAME` | Item / HSN | GSTR-2B fuzzy match |

### 3.3 Cloud connectors

- **Zoho Books cloud API** — OAuth 2.0, server-side token sync, pulls invoices/bills into documents vault.
- **Resend** — email reminders, invoice delivery, partner alerts (server-only `RESEND_API_KEY`).
- **WhatsApp / Email webhooks** — inbound client document intake; webhook secret verified; files classified and auto-renamed (`Form16_AY27_FY26.pdf`, `BankStmt_AY27_FY26.pdf`).
- **Supabase Storage / Vercel Blob** — encrypted file store; path stored in `documents.file_path`.

---

## 4. Core App Router Map & UI Surfaces

All routes under `apps/firm-os/src/app/`. Layout wraps with firm context (switcher in header).

### Public (marketing + auth)

| Route | Purpose |
|---|---|
| `/` | Landing (Firm OS value prop, pack pricing) |
| `/auth/sign-in` | Firm login (sets `firm_id` JWT claim) |
| `/auth/sign-up` | New firm onboarding (create `firms` row, default partner member) |
| `/auth/reset-password` | Password reset |

### Firm workspace (auth required, `firm_id` scope)

| Route | Purpose |
|---|---|
| `/dashboard` | Firm overview: unbilled work, upcoming deadlines, exception queue count, recent activity |
| `/clients` | Client entity list + masters (directors, signatories, banks) |
| `/clients/[id]` | Client detail: mandates, documents, tasks, calendar, invoices |
| `/vault` | Document vault: search, filter by category/FY/client, download, re-classify |
| `/tasks` | Task board: Kanban by status (Cold→Pending Docs→WIP→Partner Review→Filed→Billed) |
| `/calendar` | Smart statutory calendar: per-client due dates, CBDT/MCA overrides, 14/3-day reminders |
| `/billing` | Billing matrix: unbilled work, YoY fee growth, UPI payment links, invoice status |
| `/review-gate` | Partner Review Gate: AI outputs pending partner approval (document classification, client replies, close packs) |
| `/close-packs` | Month-end close packs + working papers, SHA-256 evidence hash display |
| `/settings/packs` | Practice pack licenses (ca_pack / cs_pack / cma_pack) |
| `/settings/dpdp` | DPDP consent management + erasure logs |
| `/settings/connectors` | Tally agent status, Zoho Books OAuth, webhook config |

### Practice Pack tabs (conditional on `license_packs`)

- **CA Pack:** `/packs/ca/gstr-reco` (GSTR-2B fuzzy reco), `/packs/ca/form-3cd` (Form 3CD working papers), `/packs/ca/tds-verifier` (234A/B/C intimation)
- **CS Pack:** `/packs/cs/mca-masters` (director/signatory templates), `/packs/cs/roc-filings` (SPICe+, AOC-4, MGT-7 pre-fill)
- **CMA Pack:** `/packs/cma/udyam` (Udyam extraction), `/packs/cma/43bh-tracker` (MSME payment cutoff), `/packs/cma/mis-pack` (AI CFO working-capital MIS)

### Key components

- `FirmDashboard` — KPI cards: unbilled ₹, pending docs, upcoming deadlines, exception queue
- `ExceptionQueue` — only ~2% unmatched/duplicate/risk items from fuzzy reco; green/yellow/red confidence chips
- `ReviewGateCard` — AI output preview with Approve / Reject / Edit buttons; writes SHA-256 hash on approve
- `ClientVaultGrid` — document cards with category badge, confidence score, PII-masked indicator, download
- `SmartCalendar` — per-client due dates with override toggle for CBDT/MCA extensions
- `BillingMatrix` — unbilled work table, YoY fee growth sparkline, UPI link generator

---

## 5. Modular "Skills" & `@tax-engine/core` Integration

### Skill pipeline (Input → Output)

Each skill follows the contract: `Input → [PII Mask] → [Deterministic Rule / AI] → [Confidence Score] → [Review Gate] → Output`.

```
1. PII Masking & DPDP Shield        → local strip of PAN/Aadhaar/bank/UPI
2. Document Classification           → AI classifies file (Form16, BankStmt, GSTR2B, Notice, UdyamCert)
3. Auto-Renaming                     → content-based filename (e.g., Form16_AY27_FY26.pdf)
4. Bank-to-Ledger & GSTR-2B Reco     → fuzzy match + control totals → green/yellow/red
5. Exception Queue                   → surfaces only unmatched/duplicate/risk items
6. Partner Review Gate               → human sign-off before any post/send
7. SHA-256 Evidence Hashing          → tamper-proof close pack stamp
```

### How `@tax-engine/core` is invoked

Skills import from `@tax-engine/core` and run deterministic checks on ingested data:

```ts
// apps/firm-os/src/lib/skills/43bh-msme-cutoff.ts
import { computePresumptiveIncome } from "@tax-engine/core";

export function check43bhCutoff(payments: VendorPayment[]) {
  // deterministic: flag payments pending > 15 days (micro) / 45 days (small/medium)
  // returns green/yellow/red + disallowance estimate
}
```

```ts
// apps/firm-os/src/lib/skills/234abc-interest-audit.ts
import { compareRegimes, type TaxpayerProfile } from "@tax-engine/core";

export function audit234ABC(profile: TaxpayerProfile) {
  // deterministic: compute 234A/B/C interest exposure from advance tax paid vs due
}
```

### New deterministic skills (Firm OS specific)

| Skill | Input | `@tax-engine/core` fn | Output |
|---|---|---|---|
| 43B(h) MSME cutoff | vendor ledger + payment dates | `computePresumptiveIncome` (context) | cutoff tracker + disallowance ₹ |
| 234A/B/C audit trail | advance tax paid, due dates | slabs/surcharge from engine | interest exposure ₹ |
| 44AB → 63(1) tax audit check | turnover, presumptive flag | presumptive types | audit applicability boolean |
| GSTR-2B fuzzy reco | purchase register + GSTR-2B JSON | control-total logic | matched/unmatched + confidence |
| TDS 194Q verifier | vendor PAN + payment amounts | — | TDS rate mismatch flags |
| ITR form recommender | entity type + income composition | engine `ComparisonResult` | ITR-1 to ITR-6 recommendation |

### Plug-in mechanism

Skills live in `apps/firm-os/src/skills/` as individual TS modules with a Zod input/output schema. A registry (`skills/registry.ts`) maps `pack_key` → enabled skills. CA pack enables reco + form 3CD + TDS; CS pack enables MCA masters; CMA pack enables Udyam + MIS.

AI is used only for: PDF text extraction (via existing `doc-extractor.ts`), file renaming, fuzzy matching, and first-draft client/notice replies — never for tax math.

---

## 6. Phased Execution Roadmap (3 Milestones)

### Milestone 1 — Wedge MVP (Weeks 1–4)

**Goal:** Multi-tenant Firm Registry + Document Intake Vault + Task/Calendar Tracker + Billing Matrix + DPDP consent. No AI math yet; `@tax-engine/core` not yet wired for alerts.

| Week | Deliverable |
|---|---|
| 1 | `apps/firm-os/` scaffold; `supabase/migrations/003_firm_os.sql`; auth + firm context; `firms`, `firm_members`, `client_entities`, `entity_masters` tables + RLS |
| 2 | Document vault: upload → Supabase Storage → `documents` row; auto-rename stub; PII-mask flag; client folder view (`Client / FY / Category`) |
| 3 | Task board: `tasks` table, status pipeline Kanban, mandate checklist JSONB; `/tasks` route |
| 4 | Statutory calendar + billing matrix: `statutory_calendar`, `invoices`; UPI payment link stub; DPDP consent + erasure log; audit_log wiring |

**Exit criteria:** A CA firm can onboard, add clients, upload documents, track tasks by status, view unbilled invoices, and record DPDP consent — all with RLS enforced.

---

### Milestone 2 — Intelligence & Engine (Weeks 5–8)

**Goal:** PII Masking Skill, `@tax-engine/core` live alerts, Partner Review Gate, SHA-256 Close Pack export.

| Week | Deliverable |
|---|---|
| 5 | PII Masking & DPDP Shield service (local mask before LLM); re-scan belt-and-suspenders on cloud ingest |
| 6 | `@tax-engine/core` live alerts: 43B(h) MSME cutoff, 234A/B/C interest, 44AB audit check; writes to `break_alerts`-style table per client |
| 7 | Partner Review Gate: `/review-gate` route, Approve/Reject/Edit UI, `audit_log` on decisions |
| 8 | SHA-256 Close Pack export: `evidence_hashes` table, month-end close pack PDF + hash stamp, downloadable working papers |

**Exit criteria:** Ingested documents trigger deterministic tax alerts; partner must approve before anything posts; close packs carry SHA-256 tamper-proof hash.

---

### Milestone 3 — Practice Packs (Weeks 9–12)

**Goal:** TallyPrime XML local agent + Zoho Books sync, GSTR-2B fuzzy reco, CS MCA masters/templates, CMA Udyam/working-capital pack.

| Week | Deliverable |
|---|---|
| 9 | Tally XML local agent (read-only, local PII mask, allowlist parser) + cloud ingest endpoint `/api/v1/connectors/tally/ingest` |
| 10 | Zoho Books OAuth sync; GSTR-2B fuzzy reconciliation skill; Exception Queue (~2% unmatched items) |
| 11 | CS Pack: `entity_masters` reuse for SPICe+/INC/AOC-4/MGT-7 pre-fill templates; SRN filing audit trail |
| 12 | CMA Pack: Udyam certificate bulk extraction, 15/45-day 43B(h) payment cutoff, overdue debtor recovery, monthly AI CFO MIS pack |

**Exit criteria:** Firm OS supports all three practice packs; Tally data flows safely into the vault; fuzzy reco populates Exception Queue; CS/CMA pack features active for licensed firms.

---

## Success Metrics

| Metric | Target |
|---|---|
| Multi-tenant isolation | 0 cross-firm data leaks (RLS enforced, tested) |
| PII leakage to LLM | 0 raw PAN/Aadhaar/bank in cloud logs |
| Partner review coverage | 100% of AI outputs pass through Review Gate before post/send |
| Exception queue precision | ~2% of items flagged (green/yellow/red confidence) |
| Close pack integrity | SHA-256 hash verifiable on every exported pack |
| Build/verification | `typecheck`, `lint`, `test`, `build` all green per milestone |

---

## Immediate Next Step

Confirm the topology (monorepo `apps/firm-os/` sharing `packages/tax-engine`) and I will begin **Milestone 1** by creating `apps/firm-os/` scaffold, `003_firm_os.sql` migration, and the auth + firm context layer.
