---
name: taxcode-capital-gains-rollovers
description: Calculate Indian Capital Gains for equity STCG (Sec 196 20%), listed equity LTCG (Sec 198 12.5% above ₹1.25L), other LTCG (Sec 197 12.5%), VDA (Sec 194 30%), resident unexhausted basic-exemption absorption, rollover exemptions (Sec 82/85/86), and FA 2026 original-issue SGB rule (Sec 70(1)(x)).
license: MIT
---

# TaxBreaks.in — Capital Gains (`Sec 196–198`) & Rollovers (`Sec 82, 85, 86`)

Use this skill for listed shares, equity mutual funds, real estate, sovereign gold bonds (SGBs), debt funds, crypto/VDAs, and capital-gain rollover planning.

## 1. CLI Calculation

- Equity CG Check: `npx tsx scripts/tax-cli.ts capital-gains --json '{"stcgEquity111AInr":250000,"ltcgEquity112AInr":325000,"unexhaustedBasicExemptionInr":100000}'`
- Capital Loss Set-Off & 8-Yr Carry-Forward Check: `npx tsx scripts/tax-cli.ts capital-loss --json '{"stcgInr":100000,"ltcgInr":200000,"stclCurrentAndBroughtForwardInr":150000,"ltclCurrentAndBroughtForwardInr":180000,"filedOnOrBeforeDueDate263":true}'`
- Rules (`Sec 109–112` / `70, 74, 80`): STCL offsets STCG first and any balance offsets LTCG; LTCL offsets LTCG **only** (never STCG). Unabsorbed losses carry forward up to **8 years** strictly if ITR is filed on or before the `Sec 263(1)` due date.

## 2. Verified Statutory Rules (`IT Act 2025 + FA 2026`)

1. **Special Capital Gains Rates (Same Under Both Regimes):**
   - **Listed Equity / Equity MF STCG (`Sec 196` / `111A`, holding `≤ 12` months):** Flat **20%**.
   - **Listed Equity / Equity MF LTCG (`Sec 198` / `112A`, holding `> 12` months):** First **₹1,25,000** aggregate across all brokers/demats exempt; balance taxed at **12.5%**.
   - **Other LTCG (`Sec 197` / `112` — property, unlisted shares, gold >24m):** **12.5%** (note property indexation grandfathering exceptions for pre-23 Jul 2024 acquisitions require separate verification against the 1961/2025 transitional table).
   - **Virtual Digital Assets / Crypto (`Sec 194` / `115BBH`):** **30%** flat + `1%` TDS u/`s.393(1)` (`ITR-2/3`), **zero cost deductions except cost of acquisition, zero loss set-off, zero basic-exemption absorption**.
2. **Resident Unexhausted Basic Exemption Absorption:**
   - If a **Resident** individual's normal taxable income falls below the basic exemption limit (`₹4L` New / `₹2.5L–₹5L` Old), the unused balance absorbs `s.196` STCG & `s.198` LTCG (after `₹1.25L` exemption) and `s.197` LTCG! Not available to **NRIs**.
3. **Sec 156 (`87A`) Rebate Warning:** `s.196/197/198` capital gains count toward total income (`₹12L / ₹50L` thresholds) **but cannot be wiped out by the `s.156` rebate**.
4. **FA 2026 Critical Changes (`Sec 69` Buybacks & `Sec 70(1)(x)` SGBs):**
   - **Share Buybacks (`FA 2026 s. 42` -> `Sec 69`):** Taxed under Capital Gains, plus promoter surtax (`10% STCG / 17.5% LTCG` for individual/non-corporate promoters; `2% / 9.5%` corporate).
   - **Sovereign Gold Bonds (`FA 2026 s. 43` -> `Sec 70(1)(x)`):** Redemption exemption at maturity applies **ONLY if held by an individual from original issue till maturity** (secondary-market purchases lose maturity exemption!).
   - **No Dividend Expense Deductions (`FA 2026 s. 44` -> `Sec 93(2)`):** Interest expense against dividends or mutual fund units is `₹0`.
5. **Rollover Exemptions (`Sec 82 / 85 / 86` — legacy `54 / 54EC / 54F`):**
   - `s.82` (`54`, residential house -> house; ₹10Cr cap): 1 yr before / 2 yrs purchase / 3 yrs construction; unutilised gains parked in **CGAS before `s.263(1)` due date**.
   - `s.85` (`54EC`, NHAI/REC/PFC/IRFC bonds within 6 months, `₹50 lakh` cap).
   - `s.86` (`54F`, non-house LT asset -> 1 residential house; net consideration invested; max 1 other house on transfer date; ₹10Cr cap).
