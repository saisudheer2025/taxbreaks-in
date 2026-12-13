---
name: taxcode-house-property-80gg
description: Calculate Indian House Property income, Section 22(2) self-occupied ₹2L loan interest cap (including FA 2026 pre-construction combined cap), 2 self-occupied houses (Sec 21(7)), cross-head loss cap (Sec 109(1)(b)), New Regime loss forfeiture (Sec 202(3)), and Sec 134 (80GG) non-HRA rent deduction.
license: MIT
---

# TaxCode India — House Property (`Sec 21–22`) & Non-HRA Rent (`Sec 134`)

Use this skill for home-loan interest, let-out vs self-occupied property planning, or claiming `Section 134` (`80GG`) rent relief when paid without HRA.

## 1. CLI Calculation

- Sec 134 (`80GG`) deduction: `npx tsx scripts/tax-cli.ts 80gg --json '{"totalIncomeBefore80GGInr":900000,"annualRentPaidInr":180000,"receivesHra":false,"ownsHomeAtWorkLocationOrSelfOccupied":false}'`

## 2. Verified Statutory Clauses (`IT Act 2025 + FA 2026`)

1. **Two Self-Occupied Houses (`Sec 21(6)-(7)`):** Up to **2 residential properties** may have **nil** annual value (`s.21(7)(a)`), provided not let out during any part of the year.
2. **Standard 30% Repair Allowance (`Sec 22(1)(a)`):** Deducted from Net Annual Value (`NAV = Gross Rent − Municipal Taxes actually paid u/s 21(3)`).
3. **Self-Occupied Loan Interest Cap (`Sec 22(2)` amended by `FA 2026 s. 38`):**
   - Aggregate deduction under **`s.22(1)(b)` AND `(c)` (5-instalment pre-construction interest)** is capped at **`₹2,00,000`** (`₹30,000` if construction/acquisition not completed within 5 years from end of borrowing tax year, or loan purely for repairs).
   - Both **Old Regime only** (`s.202(2)(a)(v)` disables self-occupied deduction under New Regime).
   - Home-loan principal repayment counts inside the **₹1,50,000 `Sec 123` (`80C`)** pool.
4. **Let-Out Interest & Cross-Head Loss Cap (`Sec 109(1)(b)` & `Sec 202(2)(b)(ii)/(3)`):**
   - **Old Regime:** Let-out interest has no ceiling against rental income, and total House Property loss set off against salary/other heads is capped at **`₹2,00,000`** (`s.109(1)(b)`); excess carries forward 8 years (`s.110`).
   - **New Regime:** Let-out interest offsets rental income, **but cross-head House Property loss cannot offset salary (`s.202(2)(b)(ii)`)**, and `s.202(3)` deems disallowed loss absorbed—you forfeit carry-forward!
5. **Rent Paid Without HRA (`Sec 134` / legacy `80GG` — Old Regime Only):**
   - `min(₹5,000/month [₹60,000/yr], 25% of adjusted total income, rent paid − 10% of adjusted total income)`.
   - Barred if you receive any HRA (`s.134(4)(b)`) or you/spouse/minor child/HUF own residential accommodation at work location or claim another house self-occupied (`s.134(4)(a)`).
