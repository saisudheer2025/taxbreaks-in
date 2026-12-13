---
name: taxcode-advance-tax-interest
description: Compute quarterly Indian Advance Tax instalments (Sec 403-408), Resident Senior Citizen non-business exemption (Sec 403(3)), Sec 58 presumptive 15 March single-instalment concession, safe-harbor tolerance (Sec 425(2)), Capital Gains instalment relief, and FA 2026 late fees (Sec 428).
license: MIT
---

# TaxCode India — Advance Tax (`Sec 403–408`) & Interest / Fees (`Sec 423–428`)

Use this skill for quarterly tax planning, post-layoff consulting cashflow, capital-gain advance tax catch-ups, and verifying `234A/B/C/F` (`s.423/424/425/428`) calculations.

## 1. CLI Calculation

- Standard quarterly schedule: `npx tsx scripts/tax-cli.ts advance-tax --json '{"estimatedAnnualTaxInr":260000,"expectedTdsTcsInr":20000,"isPresumptive44ADOr44ADA":false,"isResidentSenior60PlusWithNoBusiness":false}'`
- Interest & Late Fee (`Sec 423–428 / 234A–234F`): `npx tsx scripts/tax-cli.ts interest --json '{"assessedTaxInr":260000,"tdsTcsInr":20000,"paidByQ1Inr":0,"paidByQ2Inr":0,"paidByQ3Inr":0,"paidByQ4Inr":0,"totalIncomeInr":1800000,"isPresumptive44ADOr44ADA":false,"isResidentSenior60PlusWithNoBusiness":false,"monthsFromAprilToPayment":4,"monthsPastDueDate":1}'`

## 2. Verified Statutory Rules (`IT Act 2025 + FA 2026 s. 96`)

1. **`₹10,000` Liability Trigger (`Sec 404`):** Mandatory if `(Total Estimated Tax − TDS − TCS − FTC) >= ₹10,000`.
2. **Resident Senior Citizen Relief (`Sec 403(3)`):** Individuals aged **60+ years** during the tax year with **ZERO business or profession income** owe zero advance tax (pay net tax at self-assessment before filing due date).
   - *Critical Trap:* Doing even `₹1` of consulting / F&O / business income voids `s.403(3)` relief!
3. **Standard Quarterly Instalments (`Sec 425(1)` Table):**
   - **15 June:** `15%` cumulative (12% safe-harbor threshold avoids `3%` Q1 deferment interest u/`s.425(2)(a)`)
   - **15 September:** `45%` cumulative (36% safe-harbor threshold u/`s.425(2)(b)`)
   - **15 December:** `75%` cumulative
   - **15 March:** `100%` cumulative (payments made up to **31 March** still prevent/stop `Sec 424` / `234B` April-onwards 1%/month shortfall interest!).
4. **Presumptive Single Instalment (`Sec 425(3)`):** Taxpayers declaring **exclusively `Sec 58` (`44AD / 44ADA`)** presumptive profits pay **100% by 15 March**. *(Caution: if mixed with significant salary/interest/CG, verify whether `100%-by-15-March` applies safely only to the presumptive component or monitor quarterly instalments closely!)*
5. **Capital Gains & Dividend Relief (`Sec 425(4)`):** No deferment interest for unanticipated capital gains, dividends (`excl. s.2(40)(e)`), or first-time business income if tax on those receipts is paid in full in remaining instalments or **by 31 March**.
6. **Interest & Fixed Late Fees (`Sec 423–428` + `FA 2026 s. 96`):**
   - `s.423` (`234A` late return): `1%/month` on unpaid net tax after original due date.
   - `s.424` (`234B` advance tax `<90%`): `1%/month` from `1 April` till `s.270(1)`/payment.
   - `s.428(a)/(b)` late / post-9-month revised return fee: `₹1,000` (if total income `≤ ₹5L`) else `₹5,000`.
   - `s.428(c)` **Tax Audit (`s.63`) fixed late fee:** **`₹75,000`** (`≤1 month`) or **`₹1,50,000`** (`>1 month`); `s.428(d)` TP report fee: **`₹50,000` / `₹1,00,000`**.
