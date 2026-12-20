# CMA-OS — Competitor Analysis & Master Implementation Plan

> Source: "App Recommendations v2.0" (full platform list shared by user) + live web research on Karbon, TaxDome, Double.
> Domain: India Cost Audit / CMA practice (ICMAI Rule 3/4, CRA-1→CRA-4, CAS-3/8/25) — NOT US tax prep.

---

## 1. Executive Summary

The shared list is US tax/bookkeeping practice software. CMA-OS occupies a different niche: **India cost audit automation for Cost Accountants (CMA) firms**. There is no direct Indian equivalent combining PBC chasing, TB→CRA-1 mapping, CAS validation, reconciliation, and CRA-3/CRA-4 export in one multi-tenant OS.

**The moat:** India-specific regulatory engine (Rule 3/4 applicability, CRA-2/3/4 deadlines, CAS-3/8/25 validation, MCA V3/Costing Taxonomy XBRL). Competitors below are studied for **design patterns, marketing copy, UX workflows, and monetization** — not feature cloning.

---

## 2. Full Platform Inventory (from shared list)

### Leaders (🏆) — worth detailed UX/copy study

| Category | Platform | Role |
|----------|----------|------|
| Practice Management | Canopy | PM for 50+ employee firms |
| Practice Management | Financial Cents | PM for ≤20 employee, bookkeeping-led |
| Practice Management | Karbon | PM for 4-30 people, email-driven workflow |
| Practice Management | TaxDome | All-in-one, small tax-led firms, mobile-first client portal |
| Accounting Ledger | QuickBooks Online | Ecosystem leader, complex SMB |
| Accounting Ledger | Digits | QBO/Xero alternative, strong close automation |
| Accounting Ledger | Kick | MCP read/write, AI-agent friendly |
| Accounting Ledger | Rillet | Mid-market ERP, fast-growing |
| Tax Prep (US) | Drake Tax | Value, form-based |
| Tax Prep (US) | ProConnect | Cloud-native SAAS tax prep |
| Tax Prep (US) | UltraTax | Wide form support, growing firms |
| Close Automation | Double | Month-end close AI agents, review-first |
| Close Automation | Aider | Karbon-owned, reporting-leaning close |
| Close Automation | Xenett | Double-like, less streamlined |
| Tax Workflow | StanfordTax | Document request list / intake |
| Tax Workflow | TallyFor | Trial balance → business tax workflow |
| Tax Workflow | Truss | Intake + delivery |
| Engagement | Ignition | Proposals + engagement letters |
| Engagement | Anchor | Flat per-payment fee |
| Payroll | Gusto | Complete small-biz payroll (<50 EE) |
| Payroll | Rippling | Multi-entity, scales beyond payroll |
| Payroll | Justworks PEO | PEO with full bells & whistles |
| Meeting Assistants | Vinyl | Meeting assistant built for accounting firms |
| Meeting Assistants | Abacor | Security-certified fast grower |
| Meeting Assistants | Ping | Premium knowledge automation |
| Tax Planning | Corvee | Tax strategy visualization |
| Tax Planning | Holistiplan | Simple 1040 planning |
| Tax Planning | TaxPlanIQ | Strategy ID + advisory pricing |
| Tax Research | BlueJ | Category leader tax research |
| Tax Resolution | IRS Solutions | Most-mentioned tax resolution |
| Tax Resolution | PitBullTax | Second most popular |
| Miscellaneous | Uncat | Client transaction follow-up |
| Miscellaneous | RightTool | QBO Chrome extension (free + Pro) |
| Miscellaneous | Practice Protect | Credential management without revealing passwords |
| Miscellaneous | RC Reports | Reasonable compensation reports |

### Contenders (💪) — study specific strengths

| Category | Platform | Strength |
|----------|----------|----------|
| PM | Client Hub | Two-sided task management, user-friendly |
| PM | Firm360 | High-touch support |
| PM | Notion | General canvas, AI features |
| PM | Qount | Ambitious feature volume, weak usability |
| PM | Uku | Modular enable/disable |
| Ledger | Xero | QBO challenger (weak US) |
| Ledger | NetSuite | Mid-market default |
| Tax Prep | Lacerte | User-friendly pro prep |
| Tax Prep | ProSystem FX | Technically powerful, archaic UX |
| Close | Xbert | Cool but unintegrated |
| Engagement | Aiwyn | Mid-market engagement + collections |
| Engagement | Knuula | Engagement-lite, Word superpowers |
| Research | CCH AnswerConnect | Traditional CCH research |
| Research | CoCounsel | TR AI research |
| Resolution | Canopy Tax Resolution | Legacy resolution product |

### Key UX patterns extracted (applied to CMA-OS plan)

| Pattern | Source | CMA-OS Application |
|---------|--------|-------------------|
| Sidebar + topbar + global search | TaxDome, Karbon | CMA-OS layout shell (done) |
| Per-client close pages with task sections | Double | Per-client CRA-2/3/4 workflow pages |
| Review-first (fix/accept/exclude) | Double | Reconciliation/CAS validation review |
| Client portal to-do list + mobile upload | TaxDome | PBC magic-link upload (done, needs portal polish) |
| Work templates + recurring jobs | Karbon | CRA-2/3/4 annual recurrence templates |
| White-labeled client portal | TaxDome | Firm-branded PBC upload pages |
| Intake/document request list | StanfordTax | PBC document categories per client |
| Flat per-payment / per-user pricing | Anchor, Karbon | Per-firm subscription, not per-client |
| Credential management w/o revealing passwords | Practice Protect | DSC token / UDIN credential handling |
| Meeting assistant for firms | Vinyl | Client meeting notes tied to compliance tasks |

---

## 3. Design Pattern Analysis

### 3.1 Layout & Navigation
- **TaxDome/Karbon:** Left sidebar (all sections), top bar (search, help, settings), "New" button for quick creation, global search prominent.
- **Double:** Client list → expand to see close periods → click into per-client close page.
- **CMA-OS:** Implemented sidebar + topbar. Next: add global search (`/`) and "New" quick-create button.

### 3.2 Client-Centric Workflow
- **TaxDome:** Every client has a portal with to-do list, WIP tracker, billing, chat.
- **Double:** Close page per client per month with task sections (Pre-close → Reconciliation → Final Review).
- **CMA-OS:** Client detail page should be the hub: profile, tasks, PBC, TB mapping, reconciliation, invoices — one page per client per FY.

### 3.3 Review-First AI / Automation
- **Double:** AI drafts, human reviews (fix/accept/exclude). Never posts without sign-off.
- **CMA-OS:** 3-tier TB mapping (rule → keyword → bulk-tag review) follows this. CAS validation flags with human review, not auto-lock.

### 3.4 Mobile-First Client Experience
- **TaxDome:** 4.9-star mobile app, built-in scanner, clients complete organizers on phone.
- **CMA-OS:** PBC zero-login upload is mobile-friendly. Needs client portal dashboard (to-do list of pending PBC requests).

### 3.5 Pricing & Monetization
- **Karbon:** Per user/month ($59/$89), no solo plan, per-seat not per-client.
- **TaxDome:** Per-firm, all features included.
- **Double:** Per-client close + AI add-ons ($500/mo Autoclose).
- **CMA-OS recommendation:** Per-firm/month tiered (Solo / Firm / Enterprise), not per-client. Indian price sensitivity → INR pricing.

---

## 4. Marketing & Web Copy Analysis

### 4.1 Value Propositions (leaders)
- **Karbon:** "One intelligent platform to power your firm's work, clients, and revenue."
- **TaxDome:** "The operating system for your practice."
- **Double:** "Hand the work of the month-end close to AI agents."
- **StanfordTax:** "Single place to collect docs that automatically update your checklist."

### 4.2 Copy tone
- Direct, outcome-oriented, no jargon.
- Quantified benefits: "save 40 hours monthly," "paid in 4.4 days vs 11."
- Trust signals: SOC 2, user counts, "X firms worldwide."

### 4.3 CMA-OS copy direction
- Lead with regulatory certainty: "ICMAI Section 148 compliance, automated."
- Outcome: "CRA-2/3/4 deadlines never missed. TB→CRA-1 mapping in minutes, not days."
- Trust: "Built on verified ICMAI/MCA rules. CAS-3/8/25 validation included."

---

## 5. CMA-OS Positioning (India Cost Audit Niche)

| Dimension | CMA-OS | Generic PM (Karbon/TaxDome) | US Tax Software |
|-----------|--------|----------------------------|-----------------|
| Domain | Cost audit (CRA-1 to CRA-4) | General accounting/practice | US tax prep (1040, etc.) |
| Regulation | ICMAI Rule 3/4, CAS, MCA V3 | None specific | IRS, US states |
| Core workflow | TB→CRA-1 mapping, reconciliation | Client workflow, billing | Tax form prep |
| Client upload | Zero-login PBC magic link | Client portal login | Tax organizer |
| Moat | India cost audit rules engine | Workflow automation | Tax forms |

**Differentiator:** No Indian PM tool does cost audit. CMA-OS owns the regulatory engine + mapping workflow that generic PMs lack.

---

## 6. Master Implementation Plan (End-to-End)

### Phase 1: Foundation (Weeks 1-2) ✅ DONE
- Next.js scaffold, Supabase RLS schema, Client Master CRUD, auto CRA-1/Cost Audit applicability

### Phase 2: Statutory Calendar & Tasks (Weeks 3-4) ✅ DONE
- Auto CRA-2/3/4 & GST tasks, staff Kanban, DSC expiry alerts

### Phase 3: PBC Portal (Weeks 5-6) ✅ DONE
- Magic-link upload, encrypted storage, firm-side management

### Phase 4: TB Ingestion + CRA-1 Mapping (Weeks 7-8) ✅ DONE
- CSV/Excel ingestion, 3-tier mapping, bulk-tag UI, rule memory

### Phase 5: Reconciliation + CAS Validator (Weeks 9-10) 🔄 IN PROGRESS
- Financial vs Cost bridge, CAS-3/8/25 flags, maker-checker review, CRA-3 lock gate

### Phase 6: CRA-3 Export + UDIN + Billing (Weeks 11-12)
- CRA-3 draft PDF/Excel export, UDIN/SRN log, GST invoices + UPI links, pilot onboarding

### Phase 7: Platform Polish (Weeks 13-14) — NEW from competitor analysis
- Global search, "New" quick-create, client portal dashboard (to-do list), work templates, mobile PBC polish, notifications (WhatsApp/Email)

### Phase 8: AI Layer (Weeks 15-16) — NEW from Double/Karbon
- AI-assisted TB mapping suggestions, CAS flag explanations, draft CRA-3 narrative, always human-review-first

---

## 7. Immediate Next Steps (this session)

1. ✅ Fix layout.tsx metadata/build error (done — split meta.ts + shell.tsx)
2. ✅ Reconciliation engine + CAS validator + page (done, build green)
3. Add global search + "New" quick-create to topbar
4. Add client portal dashboard (PBC to-do list per client)
5. Run tsc, eslint, vitest, build; commit to `cma-pms`

---

## 8. Files Changed This Session

- `src/app/globals.css` — design tokens (palette, radius, shadows)
- `src/components/ui/button.tsx` — Button component
- `src/components/ui/card.tsx` — Card component family
- `src/components/ui/badge.tsx` — Badge component
- `src/components/ui/input.tsx` — Input, Select, Label, Field
- `src/components/ui/alert.tsx` — Alert component
- `src/components/ui/empty-state.tsx` — EmptyState component
- `src/components/ui/page-header.tsx` — PageHeader, PageShell
- `src/components/layout/sidebar.tsx` — Sidebar + Topbar
- `src/components/layout/shell.tsx` — client Shell boundary
- `src/app/meta.ts` — metadata export (server)
- `src/app/layout.tsx` — server RootLayout
- `src/app/page.tsx` — landing page refactor (stat cards, feature cards)
- `src/app/clients/page.tsx` — client master table refactor
- `src/app/clients/new/page.tsx` — new client form refactor
- `src/lib/reconcile.ts` — reconciliation engine + CAS validator
- `src/lib/reconcile.test.ts` — 8 reconciliation/CAS tests
- `src/lib/reconcile-crud.ts` — Supabase CRUD for reconciliations
- `src/app/clients/[id]/reconcile/page.tsx` — reconcile page
