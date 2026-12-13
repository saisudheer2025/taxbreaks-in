---
name: taxcode-deductions-pools
description: Audit Indian Chapter VIII (Old Regime) deduction pools without double-counting—covering Sec 123 (₹1.5L 80C pool), Sec 124(3) (₹50k personal NPS), Sec 125 (Agniveer), Sec 126 (health insurance & ₹5k preventive sub-limit), Sec 153 (₹10k/₹50k bank interest), 80E, and 80G donation limits.
license: MIT
---

# TaxCode India — Deductions Pools & Anti-Double-Counting Guide

Use this skill whenever reviewing Old Regime deductions so shared statutory pools (`cap_groups`) are maximized cleanly without exceeding legal ceilings.

## 1. CLI Calculation

- 80G Eligible Cap (`s.133` / `80G`): `npx tsx scripts/tax-cli.ts 80g --json '{"adjustedGrossTotalIncomeInr":1200000,"qualifyingDonationInr":100000,"deductionPct":100}'`

## 2. Shared Statutory Pools (`IT Act 2025 Chapter VIII` — Old Regime Unless Noted)

1. **`Sec 123` Combined `₹1,50,000` Pool (legacy `80C + 80CCC + 80CCD(1)`):**
   - Includes EPF (employee share), VPF, PPF, ELSS mutual funds, Life Insurance premiums, Sukanya Samriddhi, NSC, 5-year tax-saver FD, Home Loan Principal + Stamp Duty/Registration, and School/College Tuition Fees (max 2 children).
   - **Trap:** EPF auto-deducted via payroll (`Form 130/16`) already consumes part of `₹1.5L`—check payslips before buying duplicate lock-in instruments.
2. **`Sec 124(3)` Personal NPS `₹50,000` Pool (legacy `80CCD(1B)`):**
   - Strictly **over and above** the `₹1,50,000` `s.123` ceiling. Never double-count the same Tier-I rupee in both `s.123` and `s.124(3)`.
3. **`Sec 125` Agniveer Corpus Fund:**
   - Own contribution `s.125(1)` is Old Regime only; Central Government matching contribution `s.125(2)` survives in **New Regime (`s.202(2)(a)(xii)`)**.
4. **`Sec 126` Health Pools (`₹25,000 / ₹50,000` — legacy `80D`):**
   - Pool A: Self, spouse & dependent children = `₹25,000` (`₹50,000` if any insured individual is a resident senior citizen 60+).
   - Pool B: Parents = `₹25,000` (`₹50,000` if either parent is senior 60+).
   - **Critical Sub-Limit:** Preventive health check-up (`₹5,000` aggregate across both pools) sits **inside** Pool A/B limits—never on top! Non-cash payment mandatory for insurance premiums and uninsured senior medical expenditure (`s.126(2)-(5)`).
5. **`Sec 153` Bank Interest (`₹10,000 / ₹50,000` — legacy `80TTA / 80TTB`):**
   - Regular resident individuals (`<60 yrs`): savings account interest up to **₹10,000** (`s.153(1)` — excludes FD/RD interest!).
   - Resident Seniors (`60+ yrs`): savings + FD + post-office deposit interest up to **₹50,000** (`s.153(2)` — **replaces**, never stacks on, `₹10,000`).
6. **`80E` Education Loan Interest & `80G` Donations:**
   - Full higher-education loan interest deductible for up to 8 assessment/tax years (no rupee cap).
   - Cash donations above **₹2,000** are strictly disallowed under `80G` / `Sec 133`; retain **Form 10BE / donee certificate**.
