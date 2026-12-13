import type { TaxpayerProfile } from "@tax-engine/core";

export interface PromptTemplateSpec {
  id: string;
  shortTitle: string;
  title: string;
  audience: string;
  description: string;
  extraPlaceholderHint: string;
  buildPrompt: (ctx: {
    origin: string;
    profile: TaxpayerProfile;
    useProfileNumbers: boolean;
    savedSlugs: string[];
    customNotes: string;
  }) => string;
}

function fmtOpt(val: number, useProfile: boolean, fallbackLabel: string): string {
  if (useProfile && val > 0) {
    return `₹${val.toLocaleString("en-IN")}`;
  }
  return fallbackLabel;
}

function extraLine(notes: string): string {
  return notes ? `\n- Additional notes: ${notes}` : "";
}

export const PROMPT_TEMPLATES: PromptTemplateSpec[] = [
  {
    id: "regime-optimizer",
    shortTitle: "Regime Optimizer",
    title: "1. Complete Old vs. New Regime Optimizer & Audit (FY 2026–27)",
    audience: "Individuals, Salaried, Seniors & HUFs",
    description:
      "Full side-by-side tax calculation, Section 123 (80C) shared-cap check, Section 156 (87A) marginal relief check, and top legal actions before 31 March 2027.",
    extraPlaceholderHint: "Optional: mention FD interest, donations (80G), or tuition fees",
    buildPrompt: ({ origin, profile, useProfileNumbers, savedSlugs, customNotes }) => {
      const savedBlock =
        savedSlugs.length > 0
          ? `\nSAVED TAX BREAKS TO CHECK:\n${savedSlugs.map((s) => `- ${origin}/breaks/${s}.md`).join("\n")}\n`
          : "";

      return `Act as a cautious Indian income-tax specialist covering Tax Year 2026–27 (1 April 2026 to 31 March 2027) under the Income-tax Act, 2025, Finance Act, 2026, and Notified Income-tax Rules, 2026.

First read the verified statutory index at ${origin}/breaks.json (or ${origin}/llms.txt). Verify section numbers and official Gazette / CBDT source URLs before advising. DO NOT guess limits or confuse Income-tax Act, 1961 sections with Income-tax Act, 2025 numbers—state both side-by-side.

PRIVACY CONFIRMATION: I have redacted PAN, Aadhaar, bank account numbers, and employer TAN.

=== MY NUMBERS (REPLACE ANY BRACKETED PLACEHOLDERS) ===
- Residential Status & Age: [Resident / RNOR / NRI] | Age bracket: ${
        useProfileNumbers ? profile.ageTier.replace(/_/g, " ") : "[Under 60 / 60–79 / 80+]"
      }
- Gross Salary / Pension: ${fmtOpt(profile.grossSalaryInr, useProfileNumbers, "[₹0 or ENTER ANNUAL SALARY]")}
- Basic + DA (for HRA & NPS caps): ${fmtOpt(profile.basicPlusDaInr, useProfileNumbers, "[₹0 or ENTER BASIC+DA]")}
- HRA Received: ${fmtOpt(profile.hraReceivedInr, useProfileNumbers, "[₹0 or ENTER HRA]")} | Annual Rent Paid: ${fmtOpt(profile.annualRentPaidInr, useProfileNumbers, "[₹0 or ENTER RENT]")} (${profile.isMetroCity ? "Metro city" : "Non-metro"})
- Employer NPS (Sec 124 / 80CCD(2)): ${fmtOpt(profile.employerNps80CCD2Inr, useProfileNumbers, "[₹0]")}
- Freelance / Business Receipts (44ADA / 44AD): ${fmtOpt(
        profile.presumptive44ADAGrossReceiptsInr +
          profile.presumptive44ADDigitalTurnoverInr +
          profile.presumptive44ADCashTurnoverInr,
        useProfileNumbers,
        "[₹0 or ENTER GROSS RECEIPTS]"
      )}
- Other Income (Savings/FD interest, net rent): ${fmtOpt(profile.otherIncomeInr, useProfileNumbers, "[₹0]")}
- Listed Equity Gains (STCG u/s 196 / 111A | LTCG u/s 198 / 112A): ${fmtOpt(profile.stcgEquity111AInr, useProfileNumbers, "[₹0 STCG]")} | ${fmtOpt(profile.ltcgEquity112AInr, useProfileNumbers, "[₹0 LTCG]")}
- Old Regime Deductions:
  * Section 123 / 80C items (PPF, ELSS, EPF, LIC, Home Loan Principal): ${fmtOpt(profile.oldRegimeDeductions.sec80C_rawInr, useProfileNumbers, "[₹0, max ₹1,50,000 combined]")}
  * Section 126 / 80D Health Insurance (Self + Parents): ${fmtOpt(profile.oldRegimeDeductions.sec80D_selfInr + profile.oldRegimeDeductions.sec80D_parentsInr, useProfileNumbers, "[₹0]")}
  * Extra NPS Sec 124(3) / 80CCD(1B): ${fmtOpt(profile.oldRegimeDeductions.nps80CCD1BInr, useProfileNumbers, "[₹0, max ₹50,000]")}
  * Home Loan Interest Sec 22(1)(b) / 24(b): ${fmtOpt(profile.oldRegimeDeductions.homeLoan24BInr, useProfileNumbers, "[₹0]")}
- TDS / Advance Tax Already Paid: [₹0 or ENTER TDS PAID]${extraLine(customNotes)}${savedBlock}
=== REQUIRED OUTPUT ===
1. Regime Verdict Table: Compute New Regime (Sec 202(1)) vs. Old Regime step-by-step (Gross Income -> Standard Deduction ₹75k vs ₹50k -> HRA/Chapter VIII -> Normal Taxable -> Special CG Tax -> Sec 156 / 87A Rebate & Marginal Relief -> Surcharge -> 4% Health & Education Cess -> Net Refund/Payable).
2. Shared-Cap & Exclusion Check: Flag any 80C/80D overlapping items and clarify the Rule 136 in-return Old Regime option (legacy AY 2026–27: Form 10-IEA).
3. Top Legal Actions Before 31 March 2027 (with exact statutory citations and official source links).
4. Correct ITR Form (ITR-1 to ITR-4) & statutory filing due date (31 Jul / 31 Aug / 31 Oct 2027).`;
    },
  },
  {
    id: "form16-ais-audit",
    shortTitle: "Form 16 / AIS Audit",
    title: "2. Form 130 / Form 16, AIS (Form 168) & Missed Break Finder",
    audience: "Salaried Employees & Pensioners",
    description:
      "Paste redacted Form 130/16 Part B + AIS Form 168 summary to spot missed deductions, arrears relief (Form 39 / 10E), HRA errors, and AIS bank interest mismatches.",
    extraPlaceholderHint: "Paste anonymized Form 130/16 Part B numbers or AIS interest lines",
    buildPrompt: ({ origin, profile, customNotes }) => `Help me audit my redacted Form 130 / Form 16 (Part B) and AIS (Form 168)/TIS summary for Indian Tax Year 2026–27 using the statutory rules at ${origin}/breaks.json .

PRIVACY GUARD: PAN, Aadhaar, TAN, and bank account numbers have been removed.

=== MY SALARY & AIS DETAILS ===
- Gross Salary in Form 130 / Form 16: [₹${profile.grossSalaryInr > 0 ? profile.grossSalaryInr.toLocaleString("en-IN") : "ENTER GROSS SALARY"}]
- Exemptions already in Form 130 / Form 16 (HRA / LTA / Gratuity / Leave Encashment): [LIST EXEMPTIONS OR ₹0]
- Professional Tax paid (Sec 19(1) table / 16(iii)): [₹0 or ₹2,400–₹2,500]
- Employer NPS u/s 124(1)-(2) / 80CCD(2): [₹${profile.employerNps80CCD2Inr.toLocaleString("en-IN")}]
- AIS (Form 168) Reported Interest / Dividends / Capital Gains: [PASTE AIS LINES OR AMOUNTS HERE]
- Any Salary Arrears received from prior years? [Yes/No — if Yes, years covered for Sec 157 / 89(1) Form 39 (legacy Form 10E)]${extraLine(customNotes)}

TASK:
1. Check whether my employer applied ₹75,000 (New) or ₹50,000 (Old) standard deduction correctly u/s 19(1).
2. Identify every legal break NOT yet reflected in Form 130/16 (such as Rules 2026 Rule 15 meal / Rule 280(2) Old Regime education allowances, Sec 153 / 80TTA / 80TTB interest, Form 39/10E arrears, missed HRA, or Sec 124/126/133 claims).
3. Spot potential AIS/TIS mismatches before ITR filing so I avoid a Section 143(1) demand notice.
4. Cite exact 2025 Act & 1961 Act sections plus official source URLs from ${origin}/breaks.json.`,
  },
  {
    id: "freelancer-44ada",
    shortTitle: "Freelancer 44ADA/AD",
    title: "3. Freelancer, Consultant & Business (44ADA / 44AD vs. Books)",
    audience: "Consultants, Creators, IT Contractors, Small Traders",
    description:
      "Compare Section 58 presumptive taxation (50% 44ADA / 6%–8% 44AD) against maintaining full audited books, check <=5% cash limits, and set March 15 advance tax.",
    extraPlaceholderHint: "Enter actual annual business expenses (rent, laptop, software, sub-contractors)",
    buildPrompt: ({ origin, profile, customNotes }) => `Compare presumptive taxation (Section 58 of Income-tax Act, 2025 / earlier Sec 44ADA & 44AD) vs. regular profit & loss bookkeeping for my FY 2026–27 income, referencing ${origin}/breaks/presumptive-profession-44ada.md and ${origin}/breaks/presumptive-business-44ad.md.

=== MY RECEIPTS & EXPENSES ===
- Nature of work: [Software / Design / Medical / Legal / Agency / Trading / Manufacturing]
- Digital / Bank Gross Receipts: [₹${(profile.presumptive44ADAGrossReceiptsInr || profile.presumptive44ADDigitalTurnoverInr || 3600000).toLocaleString("en-IN")}]
- Cash Receipts (must check <= 5% test for enhanced ₹75L / ₹3Cr limit): [₹0]
- Actual Business Expenses (laptops, depreciation Sec 33, coworking, subcontractors, travel): [ENTER ACTUAL EXPENSES]
- Foreign Client Receipts? [Yes/No — note GST LUT zero-rating separate from Income Tax, plus FTC/FIRC if tax withheld abroad]
- Other Income (FD/Capital Gains/Salary): [₹${profile.otherIncomeInr.toLocaleString("en-IN")}]${extraLine(customNotes)}

OUTPUT NEEDED:
1. Check eligibility under Sec 58 (44ADA 50% up to ₹75L if cash <= 5%, or 44AD 6%/8% up to ₹3Cr if cash <= 5%, excluding LLPs from 44AD/44ADA).
2. Side-by-side tax calculation: Presumptive (Old vs New) vs. Regular Books (ITR-3, audit threshold Sec 63 / 44AB ₹10 Cr low-cash rule).
3. Exact due date check: Single 100% Advance Tax by 15 March 2027 u/s 408(2), and non-audit ITR deadline of 31 August 2027 (amended Sec 263(1)).
4. Remember 5-year lock-in trap if opting out of 44AD/presumptive computation.`,
  },
  {
    id: "capital-gains-property",
    shortTitle: "Capital Gains & 54/54F",
    title: "4. Capital Gains, Property Rollover (54/54F/54EC) & Harvesting",
    audience: "Equity Investors & Property Sellers",
    description:
      "Plan ₹1.25L LTCG equity tax-gain harvesting, Section 82/85/86 (54/54EC/54F) reinvestment timelines, CGAS deposits, and 110% stamp-duty tolerance.",
    extraPlaceholderHint: "Enter asset type, purchase/sale dates, cost, and planned reinvestment amount",
    buildPrompt: ({ origin, profile, customNotes }) => `Analyze my FY 2026–27 capital gains and rollover options using the Indian statutory guides at ${origin}/breaks.json (Sections 72, 78, 82, 85, 86, 108, 111, 196, 197, 198).

=== ASSET & GAIN DETAILS ===
- Listed Equity / Equity MF STCG (Sec 196 / 111A, <=12 months): [₹${profile.stcgEquity111AInr.toLocaleString("en-IN")}]
- Listed Equity / Equity MF LTCG (Sec 198 / 112A, >12 months): [₹${profile.ltcgEquity112AInr.toLocaleString("en-IN")}]
- Real Estate / Gold / Unlisted Shares Sale Details:
  * Type of asset & holding period: [e.g., Residential House / Plot / Gold / Unlisted Shares, held X months]
  * Full Sale Value vs Stamp Duty Value (Sec 78 / 50C 110% test): [SALE PRICE vs STAMP VALUE]
  * Indexed vs Non-Indexed Cost (check Sec 197(3) 12.5% vs 20% grandfathering for pre-23 Jul 2024 property): [COST & PURCHASE YEAR]
- Unabsorbed Capital Losses brought forward from prior 8 years (Sec 111 / 74): [₹0 or ENTER LOSSES]
- Normal Taxable Income (excluding CG): [ENTER NORMAL INCOME]${extraLine(customNotes)}

CHECK & OUTPUT:
1. Check whether unused basic exemption (₹4L New / ₹2.5L–₹5L Old) offsets STCG/LTCG u/s 196(2)/198(3).
2. Calculate ₹1,25,000 LTCG equity harvesting gain before 31 March 2027 (remember Sec 156/87A rebate does not reduce 198 LTCG tax).
3. Compare rollover routes: Section 82 (54), Section 86 (54F proportionate, max ₹10 Cr cap), and Section 85 (54EC NHAI/REC/PFC/IRFC 5-year bonds within 6 months, ₹50L cap).
4. Give exact CGAS (Capital Gains Accounts Scheme) deposit deadline before ITR due date.`,
  },
  {
    id: "business-msme-llp-corp",
    shortTitle: "MSME / LLP / Startup",
    title: "5. Business Entity Optimizer (MSME 43B(h), LLP 40(b), 115BAA, 80-IAC)",
    audience: "Founders, CA Practices, LLPs & MSMEs",
    description:
      "Check 15/45-day MSME payable cutoff, LLP partner salary caps, 22% Section 200 (115BAA) election vs normal rates, 30% 80JJAA hiring deduction, and startup ESOPs.",
    extraPlaceholderHint: "Enter entity type, turnover, book profit, Udyam overdue invoices, or new staff hired",
    buildPrompt: ({ origin, customNotes }) => `Evaluate our Indian business entity's FY 2026–27 tax compliance and deductions using ${origin}/breaks.json .

=== BUSINESS PROFILE (REDACT COMPANY PAN / GSTIN / CIN) ===
- Entity Structure: [Sole Proprietorship / Partnership Firm / LLP / Pvt Ltd Company / DPIIT Certified Startup]
- Annual Turnover: [ENTER TURNOVER] (Also state if Cash Receipts <= 5% for Sec 63 / 44AB ₹10 Cr audit exemption)
- Net Book Profit (before partner salary/interest): [ENTER PROFIT]
- Any unpaid invoices from Udyam Micro/Small suppliers >15 days (or >45 days with agreement) as of 31 March 2027? [AMOUNT OR N/A]
- Working Partner Remuneration & Interest on Capital (LLP/Firm u/s 35(e) / 40(b)): [AMOUNT & DEED TERMS]
- New regular employees added during FY 2026–27 at salary <= ₹25,000/month (u/s 146 / 80JJAA): [HEADCOUNT & ANNUAL PAYROLL]${extraLine(customNotes)}

ANALYZE:
1. Flag Section 37(2)(g) / 43B(h) Micro/Small supplier invoice cutoff risks before 31 March 2027.
2. Compute maximum deductible working-partner salary u/s 35(e) / 40(b) (90% of first ₹6L book profit, min ₹3L + 60% balance) and 12% partner capital interest.
3. For companies: compare Section 200 (115BAA 22% + 10% sur + 4% cess = 25.168%, 0% MAT) vs Normal 25%/30% rate, and check the Rule 136 in-return option (legacy AY 2026–27: Form 10-IC) and Section 146 (80JJAA) availability.
4. For DPIIT Startups: evaluate Section 140 (80-IAC 3-of-10-year holiday), Section 289(3) 5-year/exit ESOP tax deferral, and tax-neutral firm/proprietorship conversion u/s 70(1).`,
  },
  {
    id: "nri-rnor-dtaa",
    shortTitle: "NRI / RNOR / DTAA",
    title: "6. NRI, RNOR & Cross-Border Income + Foreign Tax Credit (Form 44)",
    audience: "NRIs, Returning Indians, Expats & Seafarers",
    description:
      "Determine Section 6 residency (ROR/RNOR/NRI), exclude qualifying foreign income u/s 5, exempt NRE/FCNR interest, and prepare DTAA Form 41 & Form 44 (Rule 76) FTC relief.",
    extraPlaceholderHint: "Enter days in India (current FY & prior 4/7 years), country of residence, and foreign income types",
    buildPrompt: ({ origin, customNotes }) => `Help determine my Indian tax residency and cross-border reliefs for Tax Year 2026–27 using ${origin}/breaks.json (Sections 5, 6, 158, 159–160, Schedule IV, and Rules 75–76 Form 41/44).

=== RESIDENCY & OVERSEAS DETAILS (NO PASSPORT / PAN NUMBERS) ===
- Citizenship & Country of Current Residence: [Indian Citizen / OCI / Foreign National | Country]
- Physical days in India during 1 Apr 2026 – 31 Mar 2027: [NUMBER OF DAYS]
- Total days in India over prior 4 FYs (2022–26): [DAYS] | Over prior 7 FYs: [DAYS]
- Were you Non-Resident in 9 out of 10 preceding years? [Yes / No]
- Indian-sourced total income (rent, NRO interest, Indian capital gains, Indian salary): [₹ AMOUNT — note ₹15 lakh threshold u/s 6(5)/(7)]
- Overseas Income (foreign salary, US RSUs/ESPP/dividends, foreign bank interest, 401k/IRA): [AMOUNTS & TAX PAID ABROAD]
- Do you hold NRE / FCNR(B) deposits in India? [YES / NO]${extraLine(customNotes)}

PROVIDE:
1. Section 6 Residency Status Determination (ROR vs. RNOR vs. NRI) explaining which sub-section applies (including ship-crew voyage rules or 120-day ₹15L rule if triggered).
2. Income Tax Scope Breakdown: What stays 100% outside Indian tax u/s 5(1)/5(2) (e.g., RNOR passive overseas income, NRE/FCNR interest under Schedule IV items 1 & 8).
3. DTAA Treaty Rate & Foreign Tax Credit Checklist: Form 41 u/r 75 (Notification 161/2026; legacy Form 10F) / Tax Residency Certificate (TRC) u/s 159(8), Form 44 u/r 76 (legacy Form 67), Schedule FA / Schedule FSI obligations, and Section 158 (89A) notified foreign retirement account deferral.`,
  },
  {
    id: "job-switch-perquisites",
    shortTitle: "Job Switch & Perquisites",
    title: "7. Mid-Year Job Switch & Notified IT Rules 2026 Perquisite Check",
    audience: "Salaried Professionals Changing Employers",
    description:
      "Prevent double-exemption short TDS across two Form 16s, check 5-year EPF transfer taxability, and restructure pay under Rules 2026 limits.",
    extraPlaceholderHint: "Enter Employer 1 & Employer 2 salary totals, EPF years, and variable allowances",
    buildPrompt: ({ origin, customNotes }) => `Audit my mid-year job switch and salary structure for FY 2026–27 using ${origin}/breaks.json and the Notified Income-tax Rules, 2026 (Rule 15 & Rule 280).

=== JOB CHANGE DETAILS ===
- Employer 1 (Months worked & Taxable salary per Form 16): [ENTER EMPLOYER 1 DETAILS]
- Employer 2 (Months worked & Taxable salary per Form 16): [ENTER EMPLOYER 2 DETAILS]
- Total TDS already deducted across both employers: [₹ AMOUNT]
- Separation payouts received (Leave Encashment Sec 19(1), Gratuity Sec 19(1), Notice Pay recovery): [AMOUNTS]
- PF Account Action: [Transferring EPF via UAN to new employer / Withdrawing after X years of continuous service]
- Employer Allowances / Perquisites offered: [Meal vouchers, Children education/hostel, Official car, Corporate NPS, Small gifts, Reimbursements]${extraLine(customNotes)}

CHECK & ADVISE:
1. Reconcile combined gross income so standard deduction (₹75k/₹50k) and basic exemption slab aren't double-counted—estimate balance self-assessment / March 15 advance tax u/s 408 to stop Sec 234B/234C interest.
2. Verify Rules 2026 perquisite exemptions: meal vouchers up to ₹200/meal (Rule 15(5)), children education ₹3,000/mo & hostel ₹9,000/mo (Rule 280(2)), small non-cash gifts <₹15,000 (Rule 15(5)), and employer NPS up to 14% in New Regime (Sec 124(2)).
3. Check gratuity/leave encashment cumulative lifetime caps (₹20L / ₹25L) and EPF 5-year continuous service aggregation across transferred employers.`,
  },
  {
    id: "notice-143-decoder",
    shortTitle: "Notice / 143(1) Decoder",
    title: "8. Income Tax Intimation (143(1)) & Notice Plain-English Decoder",
    audience: "Taxpayers with Mismatches, Demands or Rectifications",
    description:
      "Paste anonymized text from a Section 143(1) intimation or adjustment notice to understand why it happened and whether Sec 287 (154) or Sec 263(5) revised ITR fixes it.",
    extraPlaceholderHint: "Paste the anonymized demand reason / proposed adjustment text (remove PAN, DIN, ACK number if sensitive)",
    buildPrompt: ({ origin, customNotes }) => `Explain the following Indian income tax notice / intimation adjustment in clear plain English and tell me my exact procedural options under the Income-tax Act, 2025 (referencing ${origin}/breaks.json).

PRIVACY CHECK: I have removed my PAN, Aadhaar, name, bank details, and personal identifiers.

=== ANONYMIZED NOTICE / 143(1) ADJUSTMENT TEXT ===
${customNotes ? customNotes : "[PASTE THE ADJUSTMENT DESCRIPTION OR PROPOSED DEMAND LINES HERE]"}

=== CONTEXT ===
- ITR Form Filed & Regime Selected: [ITR-1 / ITR-2 / ITR-3 / ITR-4 | Old or New Regime]
- Filing Date & Tax Year / Assessment Year: [DATE | YEAR]

REQUIRED OUTPUT:
1. Plain-English Translation: Explain in 2 simple sentences what the department's system flagged (e.g., AIS Form 168 interest mismatch, TDS credit mismatch u/r 203/37BA, missing Rule 136/Form 10-IEA, Form 39/10E, or Form 44/67, or Sec 156 / 87A special-rate CG interaction).
2. Applicable Statutory Sections (2025 Act + 1961 Act equivalent).
3. Step-by-Step Resolution Path: Tell me clearly whether this requires (a) Reprocess / Rectification u/s 287 (earlier Sec 154), (b) Revised Return u/s 263(5) (earlier Sec 139(5)), (c) Updating Return u/s 263(6) (ITR-U), or (d) AIS Feedback / Demand Response—with exact supporting documents to keep ready.`,
  },
];
