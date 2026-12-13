---
name: taxcode-freelancer-opc-startup
description: End-to-end tax transition guide for laid-off employees or founders choosing between Freelancing/Solo Proprietorship (Sec 58 / 44AD-44ADA), One Person Company (OPC) or Pvt Ltd (Sec 200 22%), LLP (Sec 35 / 40(b)), MSME 43B(h) protection (Sec 37), and DPIIT Eligible Startup 80-IAC (Sec 140 & FA 2026 ₹300 Cr cap) + Share Buyback & ESOP deferral rules.
license: MIT
---

# TaxCode India — Job Loss to Freelancer, OPC, Pvt Ltd, LLP or DPIIT Startup

Use this skill when a former salaried employee or first-time founder is starting independent consulting, registering an **MSME**, choosing between **Sole Proprietorship vs LLP vs One Person Company (OPC) vs Private Limited**, or qualifying as a **DPIIT Eligible Start-up** in Tax Year 2026–27.

## 1. Deterministic Calculators (Run Locally)

- Freelance / Solo Business (`s.58`): `npx tsx scripts/tax-cli.ts presumptive --json '{"digitalTurnover44ADInr":2500000,"cashTurnover44ADInr":0,"grossReceipts44ADAInr":1800000}'`
- OPC / Pvt Ltd `Sec 200` (22%) vs Old Corporate: `npx tsx scripts/tax-cli.ts company-200 --json '{"taxableProfitInr":2500000,"turnoverBelow400Cr":true}'`
- LLP Working-Partner Cap (`Sec 35(e)`): `npx tsx scripts/tax-cli.ts partner-40b --json '{"bookProfitInr":1500000}'`
- MSME Supplier 15/45-Day Rule (`Sec 37(2)(g)`): `npx tsx scripts/tax-cli.ts msme-43bh --json '{"invoiceDateIso":"2027-02-01","hasWrittenAgreement":true,"agreedDays":45}'`
- Form & Due-Date Selector: `npx tsx scripts/tax-cli.ts itr-selector --file .agents/skills/taxcode-freelancer-opc-startup/assets/example-founder.json`

## 2. Entity & Structure Comparison (`Income-tax Act, 2025 + FA 2026 + IT Rules 2026`)

### Stage 1: Day-1 Solo Freelancer / Proprietor (`Section 58` / `ITR-3` or `ITR-4`)
- **Professionals (`s.58` Sl. 3 / `s.62(4)` — Software/IT, Consulting, Legal, Design, Accountancy):** Declare `50%` profit up to **₹50 lakh** (**₹75 lakh** if cash receipts ≤ `5%`). Single 100% advance tax instalment due **15 March** (`s.425(3)`).
- **Traders / Agencies (`s.58` Sl. 1):** `6%` digital / `8%` cash up to **₹2 crore** (**₹3 crore** if cash ≤ `5%`). Note `5-year` lock-out rule (`s.58(7)`) if opting out later!
- **Watch out:** Switching from salaried + freelance in the same year mixes salary (`s.19`) + `s.58` business income (`31 Aug` non-audit return due date under `s.263(1)(c)`, or `ITR-3` if holding unlisted startup equity / directorship u/`Rule 164(6)`!).

### Stage 2: MSME Vendor Protection (`Section 37(2)(g)` / MSMED Act, 2006 `s.15`)
- Register as a **Micro or Small Enterprise** on **Udyam** (`Service` or `Manufacturing`).
- Corporate/audited clients must pay Micro/Small suppliers within **15 days** (no written agreement) or **45 days** (written agreement)—otherwise their overdue payable is **disallowed** (`s.37(2)(g)`, excluded from `s.263(1)` grace rule!), giving small founders stronger collection leverage.

### Stage 3: One Person Company (OPC) or Private Limited (`Section 200` + `Companies Act, 2013`)
- Taxed as a domestic company at **`22%` + `10%` surcharge + `4%` cess = `25.168%`** (`s.200(1)`), **zero MAT (`s.206`)**, block depreciation capped at **`40%` (`Rule 25(2)`)**.
- Must file **`ITR-6`** via **Digital Signature Certificate (DSC)** by **31 October** (`Rule 164(9)/(12)` & `s.263(1)(c)`). Option u/`s.200(5)` is exercised inside the `s.263(1)` return (`Rule 136`).
- **Founder Remuneration vs Dividend vs Buyback:** Director salary is deductible to the OPC/Pvt Ltd and taxed at individual slabs (including `₹12L` New Regime `s.156` rebate), whereas **promoters (`>10%` holders)** exiting via share buybacks (`s.69`, `FA 2026 s.42`) pay **Capital Gains + Promoter Additional Tax (`10% STCG / 17.5% LTCG` for non-corporate promoters)**.
- *Director Disqualifier Alert (`Rule 164`):* Becoming a director in your new OPC/Pvt Ltd or holding unlisted shares disqualifies your personal return from `ITR-1` / `ITR-4` — file **`ITR-2`** (or `ITR-3` if also freelancing)!

### Stage 4: LLP (`Section 35(e)`) & DPIIT Eligible Start-up (`Section 140` + `FA 2026 s.46`)
- **LLP:** Barred from `s.58` presumptive (`ITR-5`), flat `30%` tax + surcharge/cess, working-partner remuneration cap **`₹3L` or `90%` on first `₹6L` book profit + `60%` on balance (`s.35(e)(iii)`)**, partner share of profit exempt (`Schedule III`).
- **DPIIT Start-up (`Sec 140`):** Available ONLY to **Pvt Ltd / LLP** (NOT sole proprietorships or general firms; OPCs converting/qualifying as Private Limited under Companies Act follow IMB rules) incorporated **1 Apr 2016 – 31 Mar 2030**, turnover **≤ ₹300 crore** (`FA 2026 s. 46`), holding **IMB certificate** → **100% tax holiday for 3 consecutive years out of 10** + **employee ESOP tax deferral (`Section 392(3)`)**!
