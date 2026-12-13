---
name: taxcode-itr-reconciliation
description: Step-by-step Indian Income Tax Return reconciliation and preparation workflow (Form 16 / Form 130, AIS Form 168, Form 26AS, broker Tax P&L, PII firewall, and deterministic Old vs New Regime check) grounded in the Income-tax Act, 2025, Finance Act, 2026, and Income-tax Rules, 2026.
---

# TaxCode India — ITR & Statement Reconciliation Copilot

Use this skill when helping an Indian taxpayer reconcile salary statements, bank interest, dividends, capital gains, and TDS credits before filing an ITR (`ITR-1`, `ITR-2`, `ITR-3`, or `ITR-4`), or when checking regime choice.

## 1. Non-Negotiable Guardrails

1. **Tax-Year & Act Boundary (No Year Mixing):**
   - **Tax Year 2026–27** (1 Apr 2026 – 31 Mar 2027) is governed by the **Income-tax Act, 2025** + **Finance Act, 2026** + **Notified Income-tax Rules, 2026**. The new Act uses *Tax Year* and eliminates the term "Assessment Year" (never invent "AY 2027–28").
   - **FY 2025–26 (AY 2026–27)** filings during 2026 remain governed by the **Income-tax Act, 1961**. Confirm which year the user is preparing before quoting section numbers or due dates.
2. **PII Firewall & Blind Extraction:**
   - Never ask for, store, or echo PAN, Aadhaar, TAN, portal passwords, OTPs, home addresses, or bank account numbers.
   - Before reading uploaded or pasted AIS/26AS/Form 16 tables, instruct the user to redact identity fields and replace employer/deductor names with pseudonyms (`EMPLOYER-01`, `BANK-01`, `BROKER-01`).
   - Run a mental or regex check (`[A-Z]{5}[0-9]{4}[A-Z]` PAN / `[A-Z]{4}[0-9]{5}[A-Z]` TAN) and refuse to repeat raw identifiers in summaries or saved notes.
3. **Zero LLM Arithmetic:**
   - Never estimate or compute final rupee tax liabilities purely in prose. Run TaxCode India's local deterministic CLI (`npx tsx scripts/tax-cli.ts compare-regimes --json '...'` / `--file input.json`) or use `/compare` backed by `packages/tax-engine`.
4. **Proofs-in-Hand Rule ("Two-Pass Comparison"):**
   - Separate **Pass A (Verified / Proof-in-Hand Claims)** from **Pass B (Plausible Claims Pending Receipts)**. Present the regime recommendation strictly on Pass A, and show the delta from Pass B as an incentive to collect missing receipts before filing. Never include unsubstantiated deductions in a filing worksheet.

## 2. Four-Way Document Reconciliation Workflow

Follow these four steps in order before choosing a regime or ITR form:

### Step 1: Collect Year, Residency & Entity Gate
- Confirm **Tax Year** (`2026–27` under 2025 Act vs `FY 2025–26 / AY 2026–27` under 1961 Act).
- Confirm **Residential Status** (`Section 6`: ROR, RNOR, or Non-Resident) using day counts for the current year and preceding 4/7/10 years. Rebate under `Section 156` (`87A`) and unexhausted basic-exemption CG offset apply **only to residents**.
- Check **ITR Form Disqualifiers** under `Rule 164` (2026 Rules) / legacy Rule 12: directorship, unlisted equity shares, foreign assets/signing authority (`Schedule FA`), brought-forward losses, business/F&O income, or LTCG u/s `198` (`112A`) > ₹1,25,000 immediately disqualify `ITR-1` / `ITR-4`.

### Step 2: Cross-Check the Four Source Statements
Build a reconciliation ledger matching every rupee across:
1. **Salary & Non-Salary TDS Certificates:** `Form 16` / `Form 16A` (legacy cycle) or **Form 130 / Form 131** under `Rule 215` of Income-tax Rules, 2026. Check whether the taxpayer switched employers mid-year (double-counted basic exemption & standard deduction trap!).
2. **AIS / TIS (`Form 168` under `Rule 245`):**
   - Match Savings/FD interest, Dividends, Securities sales (equity, mutual funds, SFT reporting), and Crypto/VDA (`Section 194` / `115BBH`).
   - **SFT Triage:** Large credit-card bills, mutual fund switch/SIP purchases, property purchases, or FD renewals reported in AIS Part B are *informational SFT entries*, not taxable income—record an explanation trail rather than adding them to income or deleting them silently.
3. **Form 26AS / TDS Statement:** Tie TDS deducted by every `DEDUCTOR-xx` back to income offered in the matching head. Note **Section 401** (`205` in 1961 Act) protection where tax was actually deducted but employer defaulted on deposit (requires proof: payslips/bank credits).
4. **Broker Tax P&L & Mutual Fund CAS:** Separate Equity STCG (`Section 196` / `111A` at 20%), Equity LTCG (`Section 198` / `112A` at 12.5% above ₹1,25,000), Debt/Non-Equity gains (`Section 197`), and F&O / Speculative intraday (business income -> requires `ITR-3`, never `ITR-1/2/4`).

### Step 3: Apply Mandatory Statutory Set-Off Before Regime Comparison
- Apply intra-head and inter-head loss set-off strictly in statutory order (`Sections 108–112` of 2025 Act / `Sections 70–74` of 1961 Act) before computing taxable income.
- Watch Old vs New Regime lock-ins:
  - Under `Section 202(3)`, New Regime forfeits unabsorbed self-occupied house property interest (`s.22`) and cross-head house property loss (`s.109(1)(b)` `₹2L` cap), deeming them absorbed rather than deferred.
  - Taxpayers with business/profession income who opt out into Old Regime (`Rule 136` / `Form 10-IEA`) get only **one withdrawal back to New Regime** (`Section 202(4)`).

### Step 4: Dual-Regime Computation & Challan Schedule
- Run deterministic calculations via TaxCode India (`/compare` or `/breaks.json` thresholds):
  - **New Regime (`Section 202`):** Slabs `0–4L Nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L 20%, 20–24L 25%, >24L 30%`; Standard deduction `₹75,000` (`s.19(1)`); Rebate `s.156(2)/(3)` up to `₹60,000` for resident total income ≤ `₹12,00,000` (with marginal relief just above `₹12L`; special-rate incomes excluded from rebate relief); Employer NPS `s.124(1)-(2)` up to `14%` of Basic+DA for all employers; Agniveer CG contribution `s.125(2)`.
  - **Old Regime (`FA 2026 First Schedule`):** Slabs `2.5L / 3L (60+) / 5L (80+)`; Standard deduction `₹50,000`; Rebate `s.156(1)` `₹12,500` up to `₹5L`; `s.123` (`80C`) `₹1.5L`, `s.124(3)` (`80CCD(1B)`) `₹50k`, `s.126` (`80D`), `s.153` (`80TTA/TTB`), `s.22` (`24(b)`), HRA, LTA.
- Reconcile balance payable (`Advance Tax s.403–408` + `Self-Assessment s.266`), `s.423/424/425` (`234A/B/C`) interest, and `s.516` (`288A/288B`) ₹10 rounding.
- **Final User Actions:** Remind the user that **Challan payment, Return Submission, and 30-day e-Verification** belong strictly to the taxpayer on `incometax.gov.in`.
