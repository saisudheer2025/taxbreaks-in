# Live Visual UI/UX Benchmark — US Category Leaders (2026-12-20)

Visually inspected live public pages (no logins, no form submissions):
- **Double:** `https://doublehq.com/`
- **StanfordTax:** `https://stanfordtax.com/` and `/pricing`
- **Ignition:** `https://www.ignitionapp.com/`
- **Holistiplan:** `https://www.holistiplan.com/` and `/platform/tax-planning/`
- **Baseline:** `TaxBreaks.in` (`http://localhost:3000/`)

---

## Side-by-Side Observed UI Patterns

| Dimension | Double | StanfordTax | Ignition | Holistiplan |
| --- | --- | --- | --- | --- |
| **Palette** | White + `#F8F9FB`, electric indigo/periwinkle primary, acid-lime `NEW` pill, subtle 1px light-gray borders, deep indigo mockup backdrop | White + soft lavender-to-peach hero gradient, royal cobalt blue primary, dark charcoal-slate bands, soft `#EEF0FF`-tint bento KPI card, hairline borders | White + soft sage/teal corner shapes, deep slate-teal ink (`#0F2A2E`), warm burnt-orange primary CTA & highlighted words | White + ultra-light ice-blue hero, emerald-teal brand & section band, deep navy-teal headings, bright violet-purple CTA |
| **Type & Air** | Geometric sans-serif, tight bold H1, spaced uppercase eyebrow badges; airy padding around compact UI mockups | Calm neutral sans-serif (Linear/Stripe feel for tax firms), generous line-height & whitespace | Editorial sans-serif with color-accented key phrases in headings; airy vertical rhythm | Medium lead-in + heavy bold focus phrase in hero; crisp, low-noise spacing |
| **Header & CTA** | Announcement bar + 4 nav items + `Log in` + solid indigo `Book a demo` | 4 nav items + `Login` + solid cobalt `Try for free` | Announcement bar + 6 nav items + `Contact`/`Login` + solid orange `Try for free` | Minimal logo + thin teal bottom rule + drawer menu (zero top-bar clutter) + hero violet `Book a Demo →` |
| **Above-the-Fold** | 50/50 split: left badges/H1/CTAs; right indigo panel with animated product preview | 50/50 split: left value prop + SOC 2 line; right **interactive 4-tab pill switcher** (`Intake \| Workpaper \| Prep \| Delivery`) over checklist mockup | Centered H1 + dual CTAs + dark embedded product demo frame with floating pill tags | Split: left headline + CTA; right layered tax UI card with floating mini-charts |
| **Signature UI Patterns** | Check-circle vs. hollow-ring step lists; 3 big metric cards; `1 / 2 / 3` alternating split feature bands; inline AI reasoning callouts | `01–04` numbered workflow bands; dark grouped integration grid; 2×2 KPI bento card; 3-column pricing with **highlighted cobalt middle tier + `Most popular` pill** | **5-step horizontal arrow strip** (`Signed → Project → Time → Delivered → Paid`); 3 inline stat callouts; color-coded category pills; reading-time tags | **Tax equation summary card** (`Taxable Income = AGI − Deductions`) + hairline-ruled rows + **stacked horizontal tax-bracket bar**; teal horizontal dot-stepper |

---

## Top 5 Concrete UI Upgrades for `TaxBreaks.in` (Next UI Session)

1. **Holistiplan Tax Equation Card + Stacked Slab Bar:** Upgrade the `/compare` and hero results cards from two plain total bars to a formula header (`Taxable Income = Gross − Deductions`) plus a **segmented horizontal tax-slab bar** (`0% / 5% / 10% / 15% / 20% / 30%`) and hairline-ruled breakdown rows.
2. **StanfordTax Interactive Pill Switcher Above Hero Card:** Add a segmented pill bar (`Salaried | Freelancer | Capital Gains | Deductions`) directly above the hero calculator preview for instant scenario switching.
3. **Double Numbered Step Badges & Check-State Lists:** Use soft-tinted `1 / 2 / 3` badges and filled-emerald vs. hollow-ring checklists on tax-saver & MSME action screens, paired with compact *"why this applies"* callouts.
4. **Ignition Horizontal Arrow Strip & Category Pills:** Add a 4–5 step orienting strip (`Compare → Pick Regime → Claim → Save Proof → File`) and compact color-coded category pills (`80C`, `HRA`, `MSME`, `CAPITAL GAINS`) + time tags (`2 min`) on calculator/directory cards.
5. **StanfordTax Winner-Card Highlight & Trust/KPI Strip:** Give the winning tax regime card (and any future paid tier card) a crisp colored border + `Best Choice` / `Saves ₹X` pill, and place a calm 4-item trust strip under the hero (`FY 2026–27 Updated · 412 Tax Savers · 100% Browser-Local Privacy · No Login Needed`).

---

## Rules for Executing the UI Pass Safely
- Do **not** rush CSS/layout changes across 916 pages in a single hurried edit.
- Execute cleanly in a dedicated weekend pass, checking `375px` mobile, `768px` tablet, `1440px` desktop, and `@media print` after each component update.
