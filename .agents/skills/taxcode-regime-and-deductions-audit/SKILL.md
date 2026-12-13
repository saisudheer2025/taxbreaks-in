---
name: taxcode-regime-and-deductions-audit
description: Structured Tax Year 2026–27 interview and break-even audit across all 14 TaxBreaks.in topics (Old vs New Regime, HRA, Employer/Personal NPS, Section 123/126/153 pools, Capital Gains rollovers, and Surcharge Marginal Relief).
---

# TaxBreaks.in — Tax Year 2026–27 Regime & Deductions Audit

Use this skill when a user asks *"Which tax regime saves me more in FY 2026–27?"*, *"What deductions am I missing?"*, or *"How can I legally reduce my Indian tax?"*.

## 1. Set the Baseline First (New Regime `Section 202` Default)

Explain upfront what survives inside the **New Regime (`Section 202` of Income-tax Act, 2025)** before digging for Old Regime proofs:
1. **Salary Standard Deduction (`s.19(1)`):** Flat **₹75,000** (vs ₹50,000 in Old Regime). With `Section 156(2)/(3)` rebate (`₹60,000` up to `₹12,00,000` taxable income), salaried individuals with **no special-rate income** pay **₹0 tax up to ₹12,75,000 gross salary**!
2. **Employer NPS (`s.124(1)-(2)` / legacy `80CCD(2)`):** Up to **14% of (Basic + DA)** for **both Government and Private-sector employees** (Old Regime restricts private-sector employers to **10%**!).
3. **Employer EPF + Gratuity + Leave Encashment + Agniveer (`s.125(2)`):** Tax-exempt within statutory ceilings in both regimes.
4. **Let-Out Property Interest (`s.22`):** Deductible against let-out rental income, **but cross-head house property loss cannot offset salary (`s.202(2)/(3)`)**—any disallowed excess house-loss under New Regime is forfeited rather than carried forward.
5. **Family Pension (`s.93(1)(d)`):** Lower of 1/3rd or **₹25,000** (vs ₹15,000 in Old Regime).

## 2. Systematic 6-Head Opportunity Interview

Ask targeted, plain-English questions across all income heads—never expect taxpayers to know section numbers:

1. **Salary & Perquisites:**
   - Do you receive **HRA** and pay rent in one of the **8 Rule 279 metros (`Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad, Bengaluru` — 50% cap)** or any other city (`40%`)? (Old Regime only — compute deterministically via `npx tsx scripts/tax-cli.ts hra` or TaxBreaks.in `/tools/rent-80gg`).
   - Did you incur **domestic family travel** (`LTA` once per block twice in 4 years) or pay state **Professional Tax (`₹2,400–2,500`)**? (Old Regime only).
   - Can your employer route **Employer NPS (`s.124(1)-(2)`)** via salary restructuring? Saves tax in **BOTH** New and Old regimes!
2. **House Property:**
   - Self-occupied home loan (`s.22` / `24(b)`): up to **₹2,00,000** interest deduction (Old Regime only; up to **2 self-occupied houses** allowed).
   - Home loan **principal repayment (`s.123` / `80C`)** and **stamp duty/registration in purchase year** inside ₹1.5L pool (Old Regime only).
   - Affordable housing extra interest (`80EEA` legacy continuing loans sanctioned Apr 2019–Mar 2022, stamp duty ≤ ₹45L): up to ₹1,50,000 *above* ₹2L self-occupied cap (no double-counting!).
3. **Savings, Insurance & Family (`Old Regime Pools`):**
   - **Shared `₹1,50,000` Pool (`s.123` / `80C`):** Employee EPF, VPF, PPF, ELSS mutual funds, Life Insurance, Sukanya Samriddhi, 5-yr Tax-Saver FD, NSC, Tuition Fees (max 2 children). Note: EPF alone often fills `₹70k–₹1.5L`—check payslips before buying lock-in products!
   - **Own NPS (`s.124(3)` / `80CCD(1B)`):** Extra **₹50,000** strictly above the `₹1.5L` pool (Old Regime only).
   - **Health Insurance (`s.126` / `80D`):** Self/Spouse/Children (`₹25k`, or `₹50k` if senior) + Parents (`₹25k`, or `₹50k` if senior). Uninsured senior parents' actual medical bills (non-cash) also qualify within their `₹50k` pool. Remember `₹5,000` preventive check-up is **inside**, not on top of, these pools.
   - **Bank Interest (`s.153` / `80TTA` / `80TTB`):** `₹10,000` on savings interest (`<60 yrs`) or `₹50,000` on savings + FD interest for Resident Seniors (`60+`) under Old Regime.
   - **Education Loan Interest (`80E`), Rent Without HRA (`80GG`), EV Loan (`80EEB`), Disability (`80DD/80U`), Donations (`80G`):** Check receipts, non-cash rule (`>₹2,000` cash 80G disallowed), and `s.80GG` (`min(₹5,000/mo, 25% adj total income, rent − 10% adj total income)`).
4. **Capital Gains & Rollover Planning (`s.196 / s.197 / s.198`):**
   - **Tax-Loss Harvesting before 31 March:** Realised STCL offsets both STCG and LTCG; LTCL offsets LTCG (`8-year` carry-forward if return filed by due date!).
   - **Annual Equity LTCG Harvesting (`s.198` / `112A`):** **₹1,25,000** aggregate exemption every tax year across equity shares & equity mutual funds (12.5% above ₹1.25L). Note: these gains **do count** toward the ₹12L / ₹50L thresholds!
   - **Residential Property & Bond Rollovers (`s.82 / 54`, `s.85 / 54EC`, `s.86 / 54F`):** Check 1-yr prior / 2-yr purchase / 3-yr construction timelines and `₹50 lakh` 54EC bond window (`6 months` from sale) + **CGAS** deposit before `s.263(1)` filing deadline.
5. **High-Earner Surcharge Cliffs (`₹50L`, `₹1Cr`, `₹2Cr`, `₹5Cr`):**
   - Above **₹2 crore** and **₹5 crore**: New Regime caps surcharge at **25%** (vs **37%** in Old Regime above ₹5Cr).
   - `Section 196 / 197 / 198` capital gains & dividends enjoy a **15% surcharge ceiling** (`Finance Act 2026`).
   - Within ~₹2–3L above a surcharge threshold, verify **Marginal Relief** in TaxBreaks.in `/compare` before assuming effective rate jump.

## 3. Data Grounding Rule

Fetch exact section metadata, caps, Gazette PDF citations, and plain-English rules from TaxBreaks.in endpoints (`/breaks.json`, `/breaks/<slug>.md`, `/updates.json`, `/compare`, `/tools`) rather than guessing static snapshots.
