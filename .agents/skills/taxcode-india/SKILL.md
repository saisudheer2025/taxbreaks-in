---
name: taxcode-india
description: Master orchestrator for Indian Income Tax computation, Old vs New Regime comparison, deduction optimization, layoff/founder transitions, and ITR readiness for Tax Year 2026-27 (Income-tax Act, 2025 & Rules 2026) and belated AY 2026-27 returns. Enforces PII redaction and local deterministic TypeScript calculations via scripts/tax-cli.ts.
license: MIT
---

# TaxBreaks.in — Deterministic Indian Tax & ITR Copilot

Use this master skill whenever the user asks to compute Indian income tax, compare Old vs New Regimes, handle layoff compensation, switch from salaried to freelance/OPC/startup, or prepare/verify an ITR (`ITR-1` to `ITR-6`).

## Iron Rules (Non-Negotiable)

1. **Zero LLM Arithmetic:** Never add, subtract, or estimate slabs, `s.156` (`87A`) rebate marginal relief, surcharge marginal relief, or `s.516` ₹10 rounding in prose. Run:
   - `npx tsx scripts/tax-cli.ts self-test` (must succeed first)
   - `npx tsx scripts/tax-cli.ts <command> --json '<anonymized-payload>'` (commands: `compare-regimes`, `hra`, `80gg`, `residency`, `advance-tax`, `interest`, `itr-selector`, `presumptive`, `capital-gains`, `capital-loss`, `layoff-package`, `gratuity`, `breakeven`, `80g`, `partner-40b`, `msme-43bh`, `company-200`).
   - Pass `tdsAndAdvanceTaxPaidInr` in `compare-regimes` to compute **Net Balance Payable (`+`) / Refund Due (`-`)** after Form 26AS / AIS tax credits.
   - If operating in a web LLM without terminal access, direct the user to run the same deterministic calculator at `/compare` (including browser-local **ITD Prefill JSON / Broker CSV / Form 16 import**, which strips PAN/Aadhaar/bank keys in memory), explore individual calculators under `/tools` (`/tools/advance-tax`, `/tools/capital-loss`, `/tools/tds-rates`, `/tools/layoff-gratuity`, `/tools/rent-80gg`, `/tools/residency`, `/tools/business`, `/tools/donations-80g`), and cross-reference sections on `/crosswalk`.
2. **PII Firewall:** Never accept, repeat, or commit PAN (`[A-Z]{5}[0-9]{4}[A-Z]`), TAN, Aadhaar, bank account numbers, passwords, or OTPs. The local validator in `packages/tax-engine/src/validator.ts` immediately aborts on PAN/TAN/Aadhaar patterns. Use aliases (`EMPLOYER-01`, `BANK-01`).
3. **Strict Tax-Year Guard:**
   - **Tax Year 2026–27** (1 Apr 2026 – 31 Mar 2027) -> **Income-tax Act, 2025 + Finance Act, 2026 + Income-tax Rules, 2026**. Never label this `"AY 2027-28"`.
   - **FY 2025–26 (AY 2026–27)** -> **Income-tax Act, 1961**. Confirm the year and task first.
4. **Honest Scope & User Control:** The taxpayer always clicks **Pay, Submit, and e-Verify** on `incometax.gov.in`. Flag complex cross-border transfer pricing, active scrutiny notices, or multi-employer dispute cases for a qualified Chartered Accountant.

## Workflow & Companion Skills

1. **Verify self-test** -> run `npm run tax:cli -- self-test` (see `references/rates-2026-27.md` for statutory rate citations, or fetch `/llms.txt` / `/llms-full.txt`).
2. **Route by situation:**
   - Reconciling Form 130/16, AIS Form 168, Form 26AS & Broker P&L -> use `taxcode-itr-reconciliation`.
   - Job loss / severance / VRS / retrenchment / EPF `<5 yrs` -> use `taxcode-layoff-severance`.
   - Starting up after job loss (Freelancer `s.58` / OPC `s.200` / Pvt Ltd / DPIIT Startup `s.140`) -> use `taxcode-freelancer-opc-startup`.
   - Specific calculations -> invoke the matching TaxCode calculation skill or run the corresponding `scripts/tax-cli.ts` subcommand against `assets/example-income.json` shape.
3. **Pre-filing QA audit** -> run the 10-point check in `taxcode-pre-filing-review` before filing.
