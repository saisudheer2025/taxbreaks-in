# TaxBreaks.in — Working Context (Updated 2026-12-20)

Single source of truth for the `TaxBreaks.in` repository. Keep concise and factual.

---

## 1. Current State & Branch Topology

| Item | Ref / Path | Status |
| --- | --- | --- |
| **TaxBreaks.in** (public directory + calculators) | `main` (root) | Active, healthy — `fix/full-audit` & `origin/automated/official-source-sync` merged; MSME `37(2)(g)` Auditor added at `/tools/msme` |
| **CMA-OS** (paused experiment) | `origin/cma-pms` (`48dc053`) | **Parked safely on GitHub** — do NOT build further (crowded ₹0–₹9,999/yr Indian PMS market) |
| **Firm OS** | `docs/archive/FIRM_OS_IMPLEMENTATION_PLAN.md` | **Skipped** — crowded by Jamku, Turia, Zoho Practice, Vyapar TaxOne (Suvit), PracticeStacks |
| **US `.ACH` Fraud Gate** (candidate #1 weekend bet) | Not started | Must live in its **own separate repo & domain** — do NOT mix into `TaxBreaks.in` |

Archived old planning docs live in `docs/archive/`. Local merged branch `fix/full-audit` was deleted after merging into `main`.

---

## 2. Roadmap for `TaxBreaks.in` (100% Bootstrapped, Zero Investors)

1. **Stage 1 — Free Doorway (Live):**
   Public directory of 412 verified Income-tax Act, 2025 breaks, statutory calendar, regime comparator, and standalone calculators.
2. **Stage 2 — First Real Revenue Tool (Started Today at `/tools/msme`):**
   **MSME March 31 Disallowance & Multi-Rate RBI Interest Auditor** (`Section 37(2)(g)` / legacy `43B(h)`, Tax Year 2026–27).
   - **Today (Free 60-sec front door):** 100% browser-local CSV/paste/demo audit covering 15 vs. 45-day cutoffs, `S.O. 1364(E)` Micro/Small vs. excluded Medium/Trader vendors, March 31 disallowance + extra cash tax, date-split monthly-compounded Section 16 interest (`3× RBI Bank Rate`, updated to Dec 4, 2026 `6.25%` → `18.75%`), formula-safe CSV workpaper export, and print view.
   - **Next (Only after real usage/demand):** Optional paid tier (`₹1,999/yr` SME unlimited · `₹9,999/yr` CA Firm up to 50 clients + Form 26 / Clause 22 workpapers + paid Udyam API check — never scrape `udyamregistration.gov.in`).
3. **Stage 3 — Self-Funding Expansion:**
   Add only proven compliance calculators/packs funded by revenue (e.g., RBI EDF `>₹10L` Pvt Ltd/LLP payout & 9-month realization checker). Never build a full PMS suite.

---

## 3. Verified Regulatory Facts Used in `/tools/msme`

| Rule | Effective | Detail | Primary Source |
| --- | --- | --- | --- |
| Income-tax Act, 2025 `Sec 37(2)(g)` | 1 Apr 2026 | Replaces `Sec 43B(h)` for Tax Year 2026–27; overdue Micro/Small payables unpaid by Mar 31 are deferred to year of actual payment | `incometaxindia.gov.in` |
| MSMED `Sec 15` credit period | Standing | Max **15 days** without written agreement; max **45 days** with written agreement (counted from acceptance/deemed acceptance) | MSMED Act, 2006 |
| Revised MSME caps (`S.O. 1364(E)`) | 1 Apr 2025 | Micro: ₹2.5 Cr inv / ₹10 Cr turnover · Small: ₹25 Cr inv / ₹100 Cr turnover · **Medium & Traders excluded** from `37(2)(g)` & `Sec 16` | `msme.gov.in` |
| RBI Bank Rate timeline (`Sec 16` = `3×`) | 2023–2026 | `6.75%` (8 Feb 2023–6 Feb 2025) · `6.50%` (7 Feb–8 Apr 2025) · `6.25%` (9 Apr–5 Jun 2025) · `5.75%` (6 Jun–4 Dec 2025) · `5.50%` (5 Dec 2025–3 Dec 2026) · **`6.25%` (`18.75%` p.a., eff. 4 Dec 2026)** | `rbi.org.in` / `dicgc.org.in` |

---

## 4. Privacy & Engineering Guardrails (Non-Negotiable)

- **Zero AI training & deterministic-first:** All tax, interest, and compliance math runs in pure tested TypeScript (`packages/tax-engine/`). No client CSV or PII ever leaves the browser on `/tools/msme`.
- **If adding paid backend later:** Use a **separate** Supabase project in `ap-south-1` Mumbai (never share PII tables with public `TaxBreaks.in`), mandatory MFA, strict `tenant_id` RLS, append-only `≥ 1-year` audit logs (DPDP Rule 6(1)(e)), and opt-in ZDR AI (AWS Bedrock `ap-south-1` / Vertex AI `asia-south1`) with pre-flight PII masking.
- **UI Benchmark (Live Visual Pass Done 2026-12-20):** Live visual inspection completed for `Double`, `StanfordTax`, `Ignition`, and `Holistiplan` vs. `TaxBreaks.in` — see [docs/UI_BENCHMARK_US_LEADERS.md](docs/UI_BENCHMARK_US_LEADERS.md) for palette, typography, layouts, and the Top 5 queued UI upgrades.

---

## 5. Known Non-Blocking Follow-Ups

- `scripts/validate-catalog.mjs` reports 10 minor warnings (missing legacy `act_1961_section` notes for review; 0 errors across 412 breaks).
- Optional future check: verify live `taxbreaks-in.vercel.app` deployment after pushing `main`.
