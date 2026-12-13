---
name: taxcode-regime-comparator
description: Compare Old Tax Regime vs Section 202 New Tax Regime for Indian residents in Tax Year 2026-27—calculating Section 156 (87A) rebate, ₹12L marginal relief, Old Regime deduction break-even, and Section 202(4) / Rule 136 switch restrictions deterministically.
license: MIT
---

# TaxCode India — Old vs New Regime & Break-Even Calculator

Use this skill to determine whether a resident taxpayer pays less tax under the **Section 202 New Regime** or **Old Regime**, including the exact deduction break-even threshold.

## 1. Execution Rule (Never Estimate Rebates in Prose)

Run `npx tsx scripts/tax-cli.ts compare-regimes --file .agents/skills/taxcode-india/assets/example-income.json`
or compute Old Regime break-even via `npx tsx scripts/tax-cli.ts breakeven --file .agents/skills/taxcode-india/assets/example-income.json`.

## 2. Verified Statutory Rules (`Sec 202`, `Sec 156`, `Rule 136`)

1. **New Regime (`Sec 202(1)`):** `0–4L Nil`, `4–8L 5%`, `8–12L 10%`, `12–16L 15%`, `16–20L 20%`, `20–24L 25%`, `>24L 30%`. Retains **₹75,000** salary standard deduction (`s.19(1)`), **14%** employer NPS (`s.124(1)-(2)`), `s.125(2)` Agniveer CG contribution, and `s.93(1)(d)` `₹25,000` family pension deduction.
2. **Resident Rebate (`Sec 156(2)/(3)`):** Up to **₹60,000** for resident individuals when total income ≤ **₹12,00,000** (effectively **₹12,75,000** salaried gross). Above `₹12L`, marginal relief caps normal slab tax at `(Total Income − ₹12,00,000)` **plus 4% cess** (e.g. `₹12.10L` taxable -> `₹10,400`).
3. **Special-Rate Trap:** `Sec 196` STCG (`20%`), `Sec 198` LTCG (`12.5%`), `Sec 197` LTCG (`12.5%`), and `Sec 194` VDA (`30%`) **receive no `s.156` rebate** yet still count toward the `₹12L` total-income ceiling!
4. **Old Regime (`FA 2026`):** `0–2.5L/3L(60+)/5L(80+) Nil`, `5% to 5L`, `20% 5–10L`, `30% >10L`, `₹50,000` standard deduction, `s.156(1)` rebate `₹12,500` ≤ `₹5L`.
5. **Election Mechanics (`Sec 202(4)` & `Rule 136`):**
   - Salaried/non-business filers switch freely every year inside the timely `s.263(1)` return.
   - Business/profession taxpayers opting out get **only one switch back** to New Regime (`s.202(4)(a)`) unless business ceases. Option/withdrawal is made inside the `s.263(1)` return u/`Rule 136` (legacy AY 2026–27 used Form 10-IEA).
