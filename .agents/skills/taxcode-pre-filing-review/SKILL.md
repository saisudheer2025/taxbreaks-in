---
name: taxcode-pre-filing-review
description: Second-eye quality assurance and notice-prevention audit checklist for Indian Income Tax Returns before portal submission, preventing 143(1) demands, 139(9) defective notices, shared-cap double counting, and wrong regime/ITR elections.
---

# TaxCode India — Second-Eye Pre-Filing QA & Notice Defense

Use this skill to audit a draft ITR JSON, computation sheet, or tax-saving plan before submission—catching mismatches, missed statutory caps, and notice triggers early.

## 1. Core Review Discipline

1. **Trace Every Line to Evidence:** Any deduction, exemption, or TDS credit without a matching Form 16/130, AIS Form 168, Form 26AS, or payment receipt entry must be flagged `[UNVERIFIED — PROOF REQUIRED]`.
2. **Audit Both Regimes Against Actual Eligibility:** Never recommend Old Regime purely from headline `₹1.5L + ₹50k` deductions without checking total-income thresholds (`₹12.75L` salaried effective New Regime zero-tax bar vs break-even table) and `s.202(4)` business opt-out restrictions.
3. **Cross-Reference Dual Acts:** Always report both **Income-tax Act, 2025** sections (for Tax Year 2026–27) and **1961 Act** equivalents (for AY 2026–27 & prior years) using TaxCode India's `/comparator` data or `/breaks.json`.

## 2. Ten-Point Pre-Filing Audit Checklist

Run every item sequentially and report `PASS`, `FLAG`, or `N/A`:

### Check 1: Tax Year, Act & Due-Date Gate (`Section 263(1)/(4)/(5)`)
- Verify correct year label: **FY 2025–26 = AY 2026–27 (1961 Act)** vs **Tax Year 2026–27 (2025 Act)**.
- Confirm filing due date for Tax Year 2026–27 (`Finance Act 2026 s.66`):
  - **31 July 2027:** Salaried / non-audit individuals
  - **31 August 2027:** Non-audit business/profession & partners of non-audit firms (and spouses covered by apportionment)
  - **31 October 2027:** Audit cases (`s.63` / `44AB`), companies, and audit-firm partners
  - **30 November 2027:** Transfer pricing report cases (`s.172` / `92E`)
- Flag belated & audit consequences (`s.428` as substituted by `FA 2026 s. 96`): late/revised return fee `₹5,000` (`₹1,000` if total income ≤ `₹5L`), **fixed late `s.63` tax audit report fee of `₹75,000` (≤1 month) / `₹1,50,000` (>1 month)**, `s.172` TP fee `₹50k/₹1L`, forfeiture of loss carry-forward, and confirm `Rule 136` in-return regime election inside timely `s.263(1)` return (`Form 10-IEA` only in legacy AY 2026–27).

### Check 2: ITR Form & Schedule Completeness (`Rule 164` / Legacy Rule 12)
Verify zero disqualifiers for chosen ITR:
- `ITR-1 (Sahaj)` / `ITR-4 (Sugam)` disallowed if: Total income > ₹50L, Resident but Not Ordinarily Resident (`RNOR`) or `NRI`, company director, holder of unlisted equity shares, >2 house properties, brought-forward/carry-forward losses, `Section 198` (`112A`) LTCG > ₹1.25L, any STCG (`Section 196` / `111A`) or Other LTCG (`Section 197`), VDA (`Section 194`), foreign assets/income (`Schedule FA`/`FSI`), or deferred ESOP tax (`Startups`).
- Check **Schedule AL (Assets & Liabilities)** mandate where total income exceeds statutory threshold.

### Check 3: Multi-Employer Salary & Exemption Traps (`Section 19` & `Schedule III`)
- If taxpayer switched jobs in the year, ensure **Standard Deduction** (`₹75k` New / `₹50k` Old) is claimed **once** (not per Form 16), and verify combined total income across employers so shortfall TDS + advance tax is paid before `March 31`.
- Verify **HRA** rent receipts and landlord PAN compliance (where annual rent exceeds ₹1,00,000) — remember HRA is **Old Regime only**.

### Check 4: Shared-Cap Double Counting Sweep
Check TaxCode India `cap_groups` against claimed deductions:
- **Pool `s.123` (`80C + 80CCC + 80CCD(1)`):** Combined ceiling is **₹1,50,000** (including EPF employee share, PPF, ELSS, LIC, Home Loan Principal, Tuition Fees, Sukanya Samriddhi, 5-yr FD). Watch whether `s.124(1)` employee NPS was mistakenly added inside ₹1.5L *and* again under `s.124(3)` (`80CCD(1B)`) ₹50,000!
- **Employer NPS (`s.124(1)-(2)` / `80CCD(2)`):** Verify `14%` (Central/State Govt in both regimes; all employers in **New Regime**) vs `10%` (private/other employers in **Old Regime**). Base = **Basic + DA** only (do not use Gross Salary).
- **Health Insurance (`s.126` / `80D`):** Verify `₹25,000` (₹50,000 senior) per pool (Self/Family + Parents) AND confirm the **₹5,000 Preventive Health Check-up** sub-limit sits *inside* the overall ceiling, not on top. Cash premiums are disallowed (except cash for preventive check-up).
- **Home Loan Interest & Affordable Housing:** Same rupee of housing-loan interest cannot be claimed under both `s.22` (`24(b)` ₹2L self-occupied cap) and `80EEA` (`₹1.5L` additional cap on eligible loans).

### Check 5: Rebate `s.156` (`87A`) & Special-Rate Trap
- In **New Regime**, `s.156(2)/(3)` rebates normal slab tax up to `₹60,000` for resident total income ≤ `₹12,00,000` (plus marginal relief). **Crucial check:** Equity STCG (`s.196` 20%), Equity LTCG (`s.198` 12.5%), Other LTCG (`s.197` 12.5%), and VDA (`s.194` 30%) **do NOT receive `s.156` (`87A`) rebate**, yet they **count toward total income** for the `₹12L` / `₹5L` cutoff!
- Unexhausted Basic Exemption Limit (`₹4L` New / `₹2.5L–₹5L` Old) can absorb Resident `s.196/197/198` Capital Gains—**never** VDA (`s.194`) or lottery winnings.

### Check 6: Capital Gains, Grandfathering & AIS Tie-Out
- Reconcile gross sale value in Broker P&L against **AIS Securities Sale** to prevent `Section 139(9)` / compliance-portal mismatches.
- Confirm ₹1,25,000 aggregate annual exemption on `Section 198` (`112A`) equity LTCG is applied **once per taxpayer**, not per broker/demat account.
- Check rollover conditions (`s.82` / `54`, `s.85` / `54EC`, `s.86` / `54F`) including Capital Gains Account Scheme (`CGAS`) deposit before return due date.

### Check 7: Surcharge Marginal Relief & 15% CG/Dividend Cap
- Above ₹50L, ₹1Cr, ₹2Cr, ₹5Cr: verify **15% ceiling** on surcharge attributable to `s.196/197/198` capital gains & dividends (`Finance Act 2026`), **25% max New Regime surcharge cap**, and **marginal relief** (`Wn = Un + Vn` check where total tax above threshold cannot exceed tax at threshold + excess income).

### Check 8: Mandatory Loss Set-Off & Carry-Forward Hygiene
- Confirm intra-head & inter-head set-off occurred before claiming loss carry-forward (`Schedule CFL`), and prior-year losses were only carried forward from **timely original returns**.

### Check 9: Advance Tax (`s.403–408`) & Interest (`s.423–425`) Audit
- If `(Total Tax − TDS/TCS) >= ₹10,000`, verify quarterly instalments (`15% / 45% / 75% / 100%` by `15 Jun / 15 Sep / 15 Dec / 15 Mar`), presumptive 100%-by-15-Mar exception (`s.58` serial 1/3), and **Resident Senior Citizen (`60+`) exemption** (`s.403(3)` — valid ONLY when **no business or profession income** exists).

### Check 10: Portal Pre-Filing & Post-Filing Hygiene
- Pre-validated bank account nominated for refund (`244A` interest is taxable next year).
- Any tax payable settled via **e-Pay Tax (Minor Head 300 Self-Assessment)** and CIN entered in Schedule IT so net tax payable at submit = `₹0`.
- Pending prior demands checked for `Section 245` refund adjustment before submitting.
- Confirm **30-day e-verification** completion plan immediately after upload.
