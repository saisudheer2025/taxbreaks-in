---
name: taxcode-salary-hra-nps
description: Calculate Indian Salary Standard Deduction (Sec 19), House Rent Allowance under Notified Income-tax Rules 2026 Rule 279 (expanded 8-metro 50% cap), LTA (Rule 278), and Employer/Employee NPS limits (Sec 124(1)-(4)) across Old and New Regimes.
license: MIT
---

# TaxCode India — Salary, Rule 279 HRA & Employer NPS (`Sec 124`)

Use this skill for payroll structuring, mid-year job changes, metro HRA claims, and employer NPS optimization.

## 1. CLI Calculation

- HRA check: `npx tsx scripts/tax-cli.ts hra --json '{"hraReceivedInr":360000,"basicPlusDaInr":900000,"annualRentPaidInr":420000,"city":"Bengaluru"}'`

## 2. Verified Statutory Provisions (`IT Act 2025` + `Rules 2026`)

1. **Standard Deduction & Professional Tax (`Sec 19(1)` Table Sl. 1–2):**
   - **₹75,000** (New Regime `s.202(1)`) or **₹50,000** (Old Regime) — **applied once per year even across multiple employers (`Form 130 / Form 16`)**.
   - State Professional Tax (`Article 276(2)`) is deductible only in Old Regime.
2. **HRA Exemption (`Schedule III Item 11` & `IT Rules 2026 Rule 279`, p. 244 — Old Regime Only):**
   - Exempt = least of: (a) actual HRA received; (b) `rent paid − 10% of (Basic + DA)`; (c) **50% of (Basic + DA)** in **Mumbai, Kolkata, Delhi, Chennai, Hyderabad, Pune, Ahmedabad, Bengaluru** — or **40%** elsewhere.
   - Collect rent receipts + landlord PAN if annual rent `> ₹1,00,000`. Rent to spouse generally disallowed; rent to parents requires real bank transfers + parent ITR reporting.
3. **Employer NPS Asymmetry (`Sec 124(1)-(2)` / legacy `80CCD(2)`):**
   - **New Regime:** Employer NPS up to **14% of (Basic + DA)** is deductible for **ALL employers** (Government & Private).
   - **Old Regime:** **14%** for Central/State Government employees, capped at **10%** for private/other employers (`s.124(1)`).
   - **High-Earner Ceiling (`Sec 17(1)(i)` & `Rule 16`):** Combined employer contributions across EPF + NPS + Superannuation exceeding **₹7,50,000/year** (plus annual accretion formula in `Rule 16`) are taxable perquisites!
4. **Leave Travel Assistance (`Schedule III Item 8` & `Rule 278` — Old Regime Only):**
   - 2 domestic journeys in a 4-calendar-year block (current block 2026–2029), economy air/1AC rail shortest route, max 2 surviving children (`born >= 1 Oct 1998`).
