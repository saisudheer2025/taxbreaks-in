---
name: taxcode-nri-rnor-dtaa
description: Determine Indian residential status under Section 6 (ROR / RNOR / Non-Resident, including the 120-day ₹15L rule and deemed resident test), NRI tax restrictions (no Sec 156 rebate, Sec 393 TDS), DTAA relief (Form 41/42/43), and Foreign Tax Credit (Rule 76 Form 44 & Notification 161/2026).
license: MIT
---

# TaxCode India — Residency (`Sec 6`), NRI Taxation, DTAA & Foreign Tax Credit

Use this skill for departing tech employees, returning NRIs (`RNOR` 2-to-3 year window), dual-country workers, or residents holding foreign stocks/RSUs (`Schedule FA / FSI`).

## 1. CLI Calculation

Run `npx tsx scripts/tax-cli.ts residency --json '{"daysInIndiaCurrentYear":95,"daysInIndiaPrior4Years":420,"daysInIndiaPrior7Years":500,"nonResidentIn9Of10PriorYears":true,"isIndianCitizen":true,"leavingForAbroadEmploymentOrShipCrew":false,"visitingCitizenOrPio":true,"indianSourceIncomeExceeds15L":true,"notTaxResidentInAnyOtherCountry":false}'`

## 2. Verified Statutory Rules (`Sec 6`, `IT Rules 2026 Rules 75–76`, `Notification 161/2026`)

1. **Residential Status Ladder (`Section 6`):**
   - **Resident:** In India **≥ 182 days** in tax year, OR **≥ 60 days** in year **AND ≥ 365 days** in preceding 4 years.
   - **Employment / Crew / Visiting Relaxation:** 60 days becomes **182 days** for Indian citizens leaving for abroad employment/ship crew OR visiting citizens/PIOs — **EXCEPT** where Indian-source income `> ₹15,00,000`, reducing the visiting limit to **120 days** (`-> RNOR`, not ROR!).
   - **Deemed Resident (`Sec 6(7)`):** Indian citizen with Indian income `> ₹15L` not liable to tax by domicile/residence in any other jurisdiction (`-> RNOR`).
   - **RNOR (`Sec 6(13)`):** Exempts foreign-sourced income (unless from a business controlled/profession set up in India) — valuable **2-to-3 year RSU/foreign-savings window** for returning founders/NRIs!
2. **NRI Filing & Tax Traps (`Rule 164` & `Sec 156`):**
   - **Ineligible for `ITR-1` / `ITR-4` (`Rule 164(2)/(5)`):** NRIs and RNORs MUST file **`ITR-2`** (or `ITR-3` if business income).
   - **Zero `Sec 156` (`87A`) Rebate & Zero CG Basic-Exemption Offset:** NRIs pay slab tax from basic threshold and full `20%`/`12.5%` CG tax (except `₹1.25L` exemption on `s.198` equity LTCG).
   - **Property Sale TDS (`Sec 393` / legacy `195`):** Buyer deducting tax from an NRI seller deducts at full NRI CG/slab rates (not `1%` resident property TDS!), unless the seller obtains a **Lower/Nil Deduction Certificate (`Form 128/129` u/`Rule 213–214`)**.
3. **DTAA & Foreign Tax Credit (`Rules 75–76` as amended 4 Dec 2026):**
   - **Form 44 (`Rule 76(10),(12)`):** Claim FTC on foreign income taxed in India within **12 months from end of relevant tax year** (legacy AY 2026–27 uses **Form 67**). Credit = lower of Indian tax or foreign tax (`TT buying rate` on last day of preceding month).
   - **Form 41 (`Rule 75`, substituted by Notification 161/2026 on 4 Dec 2026)** + **TRC (`Form 42/43` for residents)**: Mandatory documentation for non-resident treaty relief (legacy `Form 10F` + TRC).
   - **Schedule FA Warning:** Returning ROR residents holding RSUs, ESPPs, or foreign bank/brokerage accounts **MUST disclose Schedule FA in `ITR-2/3`** to avoid Black Money Act penalties (`₹10 lakh`).
