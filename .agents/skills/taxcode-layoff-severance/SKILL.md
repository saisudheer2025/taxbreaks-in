---
name: taxcode-layoff-severance
description: Tax guide and deterministic calculator workflow for Indian employees facing layoffs or job termination—covering Section 18(1)(a) severance pay, Retrenchment (Sec 19 Sl. 10-11), VRS (Sec 19 Sl. 12), Termination Gratuity (Sl. 6), Leave Encashment (Sl. 14), <5-year EPF contraction exemptions (Schedule XI Para 8), Sec 157 / Form 39 spread relief, notice-pay disputes, and Sec 134 (80GG) unemployment rent relief.
license: MIT
---

# TaxBreaks.in — Layoff, Severance, Gratuity, Leave Encashment & EPF Copilot

Use this skill whenever an employee in India is laid off, retrenched, taking a voluntary exit/VRS, switching mid-year, or deciding what to do with their full-and-final (FnF) settlement and EPF balance.

## 1. Deterministic Engine Rule

Never calculate FnF exemption caps in prose. Execute:
`npx tsx scripts/tax-cli.ts layoff-package --file .agents/skills/taxcode-layoff-severance/assets/example-layoff.json`
(or pass anonymized JSON via `--json`, or direct users to `/tools/layoff-gratuity`). Never accept PAN, TAN, UAN, or Aadhaar numbers.

## 2. Layoff Settlement Tax Breakdown (`Income-tax Act, 2025 & Related Laws`)

Walk through every FnF component in order:

1. **Ex-Gratia / Contractual Severance (`Section 18(1)(a)`):**
   - Compensation from an employer/former employer at or in connection with termination or modification of employment is taxable as **"profits in lieu of salary"** (`s.18(1)(a)`), unless covered by a specific `Section 19` exemption below.
   - *Contractor / non-employee termination payout* falls under `Section 92(2)(j)` ("Income from other sources").
   - *Judicial note:* Only truly discretionary, non-contractual gratuitous compensation (zero obligation/entitlement) has in limited judicial rulings been contended as non-taxable capital receipt—verify employment contract & severance deed before treating any tranche as tax-free.
2. **Retrenchment Compensation (`Section 19(1)` Table `Sl. Nos. 10 & 11`):**
   - Exempt for statutory **"workmen" under the Industrial Disputes Act, 1947** up to `min(actual received, ID Act s.25F(b) 15/26 × avg pay × years, notified ceiling ₹5,00,000)`, OR **100% exempt** if paid under a Central Government-approved protection scheme (`Sl. 11`).
3. **Voluntary Retirement / Separation (`Section 19(1)` Table `Sl. No. 12` + `Rule 20`):**
   - Exempt up to **`₹5,00,000`** once in a lifetime across qualifying schemes.
   - **Critical Statutory Bar (`s.19(2)(e)(iii)`):** You **cannot** claim `Section 157` relief (`Form 39`) on compensation exempted under `Sl. 12`.
4. **Gratuity on Termination (`Section 19(1)` Table `Sl. Nos. 5 & 6(iii)`):**
   - `Sl. No. 6(iii)` explicitly exempts gratuity received **"on termination of his employment"** (half-month average salary × completed years, capped at notified limit `₹20,00,000`; or **Payment of Gratuity Act, 1972** `s.4(2)-(3)` `15/26` formula under `Sl. 5`). Prior exempted gratuity across earlier employers reduces remaining ceiling (`s.19(2)(a)`).
5. **Earned Leave Encashment (`Section 19(1)` Table `Sl. Nos. 13 & 14`):**
   - Retains statutory words *"at the time of his retirement whether on superannuation or otherwise"* (supporting resignation/layoff separation claims up to `min` of actual, 10 months' avg salary, 30 days/yr credit ceiling, and notified `₹25,00,000` lifetime limit).
6. **EPF Withdrawal Under 5 Years (`Schedule XI Part A Para 8(1)(b)–(d)` & `Sec 392(7)`):**
   - **Laid-Off Shield:** Even with `< 5 years` of continuous service, accumulated EPF withdrawal is **100% tax-exempt** under **`Para 8(1)(b)`** if service ended due to **contraction or closure of the employer's business**, ill-health, or any **other cause beyond the employee's control**—or upon transfer to another EPF (`8(1)(c)`) or notified `Sec 124` NPS account (`8(1)(d)`).
   - Provide the employer layoff/closure letter alongside EPFO claim/Form 15G to prevent automatic **10% TDS u/s 392(7)** (`≥₹50,000` payouts).
7. **Notice-Pay Recovery Dispute (`Judicial Grey Zone`):**
   - Where employer deducts shortfall notice pay from FnF without netting Form 16/130 gross salary, tribunal decisions remain split—flag for employer FnF/Form 130 reconciliation or CA review rather than claiming an unverified deduction.
8. **Lump-Sum Spread Relief (`Section 157` + `Rule 73 Form No. 39`) & Survival Deductions:**
   - Check `Section 157` (`Form 39` under 2026 Rules; `Form 10E` in legacy AY 2026–27) for taxable termination/arrears pushing income into higher brackets.
   - During unpaid job-search / freelancing months, evaluate **Section 134 (`80GG`)** non-HRA rent deduction (`npx tsx scripts/tax-cli.ts 80gg` or `/tools/rent-80gg`) and claim refunds on excess payroll TDS deducted in earlier higher-run-rate months!
