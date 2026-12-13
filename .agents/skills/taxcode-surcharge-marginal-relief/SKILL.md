---
name: taxcode-surcharge-marginal-relief
description: Calculate Finance Act 2026 high-earner Indian income tax surcharge tiers (10%/15%/25%/37%), New Regime 25% surcharge ceiling, 15% cap on capital gains & dividends surcharge, and exact marginal relief across ₹50L, ₹1Cr, ₹2Cr, and ₹5Cr cliffs.
license: MIT
---

# TaxCode India — High-Earner Surcharge & Marginal Relief (`FA 2026`)

Use this skill for incomes crossing **₹50 lakh, ₹1 crore, ₹2 crore, or ₹5 crore**, especially where salary/business income mixes with capital gains or dividends.

## 1. CLI Calculation

Run `npx tsx scripts/tax-cli.ts compare-regimes --json '<profile>'` — `packages/tax-engine/src/slabs-2026.ts` computes tiered surcharge, 15% CG/dividend isolation, and exact marginal relief automatically.

## 2. Verified Statutory Surcharge Rules (`Finance Act 2026 First Schedule`)

| Total Income Band | Old Regime Surcharge | New Regime (`Sec 202`) Surcharge | Capital Gains (`s.196/197/198`) & Dividend Ceiling |
|---|---|---|---|
| `₹50,00,001 – ₹1,00,00,000` | **10%** | **10%** | **10%** |
| `₹1,00,00,001 – ₹2,00,00,000` | **15%** | **15%** | **15%** |
| `₹2,00,00,001 – ₹5,00,00,000` | **25%** | **25%** | **Capped at 15%** (`25%` only if *remaining normal income excluding CG/dividend* itself exceeds `₹2 Cr`!) |
| `Above ₹5,00,00,000` | **37%** | **Capped at 25%** | **Capped at 15%** (`25%/37%` only if *remaining normal income* itself exceeds `₹5 Cr`!) |

### Critical Nuances
1. **Marginal Relief (`Wn = Un + Vn`):** At every threshold (`₹50L`, `₹1Cr`, `₹2Cr`, `₹5Cr`), additional tax + surcharge caused by crossing the threshold **cannot exceed `(Total Income − Threshold)`** (after applying `4%` Health & Education Cess on top of post-relief tax + surcharge).
2. **Schedule AL (Assets & Liabilities):** Watch total income threshold triggering mandatory balance-sheet asset/liability disclosure in `ITR-2` / `ITR-3`.
3. **ESOP & Bonus Timing Trap:** Deferring or splitting an annual bonus or RSU sale across `31 March` can avoid jumping across a surcharge cliff (`₹50L / ₹1Cr / ₹2Cr`).
4. **Corporate (`Sec 200`):** Flat **10%** surcharge regardless of profit size (not tiered).
