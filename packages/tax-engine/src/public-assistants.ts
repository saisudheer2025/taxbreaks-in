/**
 * Public Decision Helpers (Tax Year 2026-27 · Income-tax Act, 2025 & Finance Act, 2026):
 * - Section 134 (1961 Act Sec 80GG): Rent deduction without HRA (Old Regime)
 * - Section 6: Individual Residential Status (ROR / RNOR / Non-Resident)
 * - Sections 403-408: Advance Tax Quarterly Instalment Schedule
 * - Section 263(1): ITR Form & Mandatory Attachment Selector
 */

export interface Sec80GGInput {
  totalIncomeBefore80GGInr: number;
  annualRentPaidInr: number;
  receivesHra: boolean;
  ownsHomeAtWorkLocationOrSelfOccupied: boolean;
}

export interface Sec80GGOutput {
  deductibleInr: number;
  disqualifiedReason: string | null;
  ruleBreakdown: {
    rentOverTenPctIncomeInr: number;
    twentyFivePctIncomeCapInr: number;
    statutoryMonthlyCapInr: number;
  };
}

export function computeSec80GGDeduction(input: Sec80GGInput): Sec80GGOutput {
  const income = Math.max(0, input.totalIncomeBefore80GGInr);
  const rent = Math.max(0, input.annualRentPaidInr);

  if (input.receivesHra) {
    return {
      deductibleInr: 0,
      disqualifiedReason:
        "Not eligible u/s 134(4)(b) if any House Rent Allowance (HRA) is part of your salary (claim Schedule III HRA instead).",
      ruleBreakdown: {
        rentOverTenPctIncomeInr: 0,
        twentyFivePctIncomeCapInr: 0,
        statutoryMonthlyCapInr: 60_000,
      },
    };
  }
  if (input.ownsHomeAtWorkLocationOrSelfOccupied) {
    return {
      deductibleInr: 0,
      disqualifiedReason:
        "Not eligible u/s 134(4)(a) if you, your spouse, minor child, or HUF own residential property at your duty/business location or claim another home as self-occupied u/s 21(6)-(7).",
      ruleBreakdown: {
        rentOverTenPctIncomeInr: 0,
        twentyFivePctIncomeCapInr: 0,
        statutoryMonthlyCapInr: 60_000,
      },
    };
  }
  if (income === 0 || rent === 0) {
    return {
      deductibleInr: 0,
      disqualifiedReason: null,
      ruleBreakdown: {
        rentOverTenPctIncomeInr: 0,
        twentyFivePctIncomeCapInr: 0,
        statutoryMonthlyCapInr: 60_000,
      },
    };
  }

  const rentOverTenPctIncomeInr = Math.max(0, Math.round(rent - 0.1 * income));
  const twentyFivePctIncomeCapInr = Math.round(0.25 * income);
  const statutoryMonthlyCapInr = 60_000; // ₹5,000/month u/s 134(2)

  return {
    deductibleInr: Math.min(
      rentOverTenPctIncomeInr,
      twentyFivePctIncomeCapInr,
      statutoryMonthlyCapInr
    ),
    disqualifiedReason: null,
    ruleBreakdown: {
      rentOverTenPctIncomeInr,
      twentyFivePctIncomeCapInr,
      statutoryMonthlyCapInr,
    },
  };
}

export interface ResidencySec6Input {
  daysInIndiaCurrentYear: number;
  daysInIndiaPrior4Years: number;
  daysInIndiaPrior7Years: number;
  nonResidentIn9Of10PriorYears: boolean;
  isIndianCitizen: boolean;
  leavingForAbroadEmploymentOrShipCrew: boolean;
  visitingCitizenOrPio: boolean;
  indianSourceIncomeExceeds15L: boolean;
  notTaxResidentInAnyOtherCountry: boolean;
}

export interface ResidencySec6Result {
  status: "ROR" | "RNOR" | "NRI";
  title: string;
  taxScopeSummary: string;
  matchedClause: string;
}

export function determineResidencyStatusSec6(
  input: ResidencySec6Input
): ResidencySec6Result {
  const daysCur = Math.max(0, Math.round(input.daysInIndiaCurrentYear));
  const days4Y = Math.max(0, Math.round(input.daysInIndiaPrior4Years));
  const days7Y = Math.max(0, Math.round(input.daysInIndiaPrior7Years));

  // Deemed resident u/s 6(7): Indian citizen not liable to tax anywhere + Indian income > ₹15L
  if (
    input.isIndianCitizen &&
    input.notTaxResidentInAnyOtherCountry &&
    input.indianSourceIncomeExceeds15L &&
    daysCur < 182
  ) {
    return {
      status: "RNOR",
      title: "Resident but Not Ordinarily Resident (Deemed Resident)",
      taxScopeSummary:
        "Indian-sourced income and income from a business/profession controlled in India are taxable; passive overseas income remains excluded u/s 5(1).",
      matchedClause: "Section 6(7) read with Section 6(13)(c) (2025 Act)",
    };
  }

  let isResident = false;
  let forcedRnorByVisitThreshold = false;

  if (daysCur >= 182) {
    isResident = true;
  } else if (
    input.visitingCitizenOrPio &&
    input.indianSourceIncomeExceeds15L &&
    daysCur >= 120 &&
    days4Y >= 365
  ) {
    // Sec 6(4)-(5) & Sec 6(13)(b): 120–181 days + > ₹15L Indian income -> RNOR
    isResident = true;
    forcedRnorByVisitThreshold = true;
  } else if (
    !input.leavingForAbroadEmploymentOrShipCrew &&
    !input.visitingCitizenOrPio &&
    daysCur >= 60 &&
    days4Y >= 365
  ) {
    isResident = true;
  }

  if (!isResident) {
    return {
      status: "NRI",
      title: "Non-Resident (NR / NRI)",
      taxScopeSummary:
        "Only income received, accrued, or deemed to accrue in India is taxable u/s 5(2). Foreign salary/gains outside India remain exempt; eligible NRE/FCNR interest is exempt under Schedule IV.",
      matchedClause: "Section 6(2)–(5) & Section 5(2) (2025 Act)",
    };
  }

  if (
    forcedRnorByVisitThreshold ||
    input.nonResidentIn9Of10PriorYears ||
    days7Y <= 729
  ) {
    return {
      status: "RNOR",
      title: "Resident but Not Ordinarily Resident (RNOR)",
      taxScopeSummary:
        "Ideal returning-Indian transitional status: foreign dividends, overseas ESOPs/capital gains, and foreign bank interest are excluded u/s 5(1) unless from an Indian-controlled business/profession.",
      matchedClause: forcedRnorByVisitThreshold
        ? "Section 6(5) & Section 6(13)(b) (2025 Act)"
        : "Section 6(13)(a) & Section 5(1) (2025 Act)",
    };
  }

  return {
    status: "ROR",
    title: "Resident and Ordinarily Resident (ROR)",
    taxScopeSummary:
      "Worldwide income is taxable in India u/s 5(1); foreign assets must be disclosed in Schedule FA and double taxation claimed via DTAA / Foreign Tax Credit (Rule 76 Form 44; legacy Form 67).",
    matchedClause: "Section 6(2) & Section 5(1) (2025 Act)",
  };
}

export interface AdvanceTaxInput {
  estimatedAnnualTaxInr: number;
  expectedTdsTcsInr: number;
  isPresumptive44ADOr44ADA: boolean;
  isResidentSenior60PlusWithNoBusiness: boolean;
}

export interface AdvanceTaxScheduleResult {
  netAdvanceTaxPayableInr: number;
  isExempt: boolean;
  exemptReason: string | null;
  instalments: Array<{
    dueDate: string;
    label: string;
    cumulativePct: number;
    cumulativeAmountInr: number;
    incrementalAmountInr: number;
  }>;
}

export function computeAdvanceTaxSchedule(
  input: AdvanceTaxInput
): AdvanceTaxScheduleResult {
  const grossTax = Math.max(0, Math.round(input.estimatedAnnualTaxInr));
  const tds = Math.max(0, Math.round(input.expectedTdsTcsInr));
  const net = Math.max(0, grossTax - tds);

  if (input.isResidentSenior60PlusWithNoBusiness) {
    return {
      netAdvanceTaxPayableInr: net,
      isExempt: true,
      exemptReason:
        "Resident seniors aged 60+ with zero business/professional income are exempt from advance tax u/s 403(3); settle net tax via self-assessment before filing.",
      instalments: [],
    };
  }

  if (net < 10_000) {
    return {
      netAdvanceTaxPayableInr: net,
      isExempt: true,
      exemptReason:
        "Net tax payable after TDS/TCS is below ₹10,000, so advance tax instalments are not triggered u/s 404.",
      instalments: [],
    };
  }

  if (input.isPresumptive44ADOr44ADA) {
    return {
      netAdvanceTaxPayableInr: net,
      isExempt: false,
      exemptReason: null,
      instalments: [
        {
          dueDate: "15 Mar 2027",
          label: "Single presumptive instalment (Sec 408(2))",
          cumulativePct: 100,
          cumulativeAmountInr: net,
          incrementalAmountInr: net,
        },
      ],
    };
  }

  const milestones = [
    { dueDate: "15 Jun 2026", label: "Q1 (15% cumulative)", pct: 15 },
    { dueDate: "15 Sep 2026", label: "Q2 (45% cumulative)", pct: 45 },
    { dueDate: "15 Dec 2026", label: "Q3 (75% cumulative)", pct: 75 },
    { dueDate: "15 Mar 2027", label: "Q4 (100% cumulative)", pct: 100 },
  ];

  let prevCum = 0;
  const instalments = milestones.map((m) => {
    const cum = Math.round((net * m.pct) / 100);
    const inc = Math.max(0, cum - prevCum);
    prevCum = cum;
    return {
      dueDate: m.dueDate,
      label: m.label,
      cumulativePct: m.pct,
      cumulativeAmountInr: cum,
      incrementalAmountInr: inc,
    };
  });

  return {
    netAdvanceTaxPayableInr: net,
    isExempt: false,
    exemptReason: null,
    instalments,
  };
}

export interface ItrWizardInput {
  entityKind:
    | "individual"
    | "huf"
    | "firm_llp"
    | "company"
    | "trust_rnpo";
  isResident: boolean;
  totalIncomeOver50L: boolean;
  hasCapitalGainsOrMultipleHomes: boolean;
  hasForeignAssetsOrIncome: boolean;
  hasPresumptive44ADOr44ADA: boolean;
  hasRegularBusinessOrFno: boolean;
  requiresTaxAuditOrTransferPricing: "none" | "tax_audit" | "transfer_pricing";
  optingForOldRegime: boolean;
}

export interface ItrWizardResult {
  recommendedForm: string;
  dueDateLabel: string;
  dueDateIso: string;
  mandatoryForms: string[];
  reason: string;
}

export function recommendItrAndForms(input: ItrWizardInput): ItrWizardResult {
  if (input.entityKind === "trust_rnpo") {
    const isNonAudit = input.requiresTaxAuditOrTransferPricing === "none";
    return {
      recommendedForm: "ITR-7",
      dueDateLabel: isNonAudit ? "31 Jul 2027 (Non-audit) / 31 Oct 2027 (RNPO audit u/s 347)" : "31 Oct 2027",
      dueDateIso: isNonAudit ? "2027-07-31" : "2027-10-31",
      mandatoryForms: ["Form 10B / 10BB (where audit applies u/s 347)"],
      reason: "Registered Non-Profit Organisations (Sec 332 / 12AB) and Section 139 trusts file ITR-7.",
    };
  }

  if (input.entityKind === "company") {
    const isTp = input.requiresTaxAuditOrTransferPricing === "transfer_pricing";
    return {
      recommendedForm: "ITR-6",
      dueDateLabel: isTp ? "30 Nov 2027" : "31 Oct 2027",
      dueDateIso: isTp ? "2027-11-30" : "2027-10-31",
      mandatoryForms: [
        "Form 3CA/3CD (if tax audit)",
        "Rule 136 in-return Sec 200 (22%) regime option (legacy AY 2026-27: Form 10-IC)",
        "DSC mandatory u/Rule 164(12)",
      ],
      reason:
        "Domestic companies (including Private Limited Companies & One Person Companies) and foreign companies not claiming RNPO exemptions file ITR-6.",
    };
  }

  if (input.entityKind === "firm_llp") {
    const isTp = input.requiresTaxAuditOrTransferPricing === "transfer_pricing";
    const isAudit = input.requiresTaxAuditOrTransferPricing === "tax_audit";
    return {
      recommendedForm: "ITR-5",
      dueDateLabel: isTp
        ? "30 Nov 2027"
        : isAudit
          ? "31 Oct 2027"
          : "31 Aug 2027",
      dueDateIso: isTp
        ? "2027-11-30"
        : isAudit
          ? "2027-10-31"
          : "2027-08-31",
      mandatoryForms: isAudit
        ? ["Form 3CA/3CB-3CD (Tax Audit Report due 30 Sep 2027)"]
        : [],
      reason: "LLPs, Partnership Firms, AOPs, and BOIs file ITR-5.",
    };
  }

  // Individual or HUF
  const isAudit = input.requiresTaxAuditOrTransferPricing === "tax_audit";
  const isTp = input.requiresTaxAuditOrTransferPricing === "transfer_pricing";

  if (input.hasRegularBusinessOrFno || isAudit || isTp) {
    const mandatoryForms = ["Form 3CB-3CD (if tax audit)"];
    if (input.optingForOldRegime) {
      mandatoryForms.push(
        "Rule 136 in-return Old Regime option (legacy AY 2026-27: Form 10-IEA)"
      );
    }
    if (input.hasForeignAssetsOrIncome) {
      mandatoryForms.push("Schedule FA + Form 44 u/Rule 76 (legacy: Form 67)");
    }
    return {
      recommendedForm: "ITR-3",
      dueDateLabel: isTp
        ? "30 Nov 2027"
        : isAudit
          ? "31 Oct 2027"
          : "31 Aug 2027",
      dueDateIso: isTp
        ? "2027-11-30"
        : isAudit
          ? "2027-10-31"
          : "2027-08-31",
      mandatoryForms,
      reason:
        "Individuals or HUFs with regular business books, F&O trading, partnership firm remuneration, or capital gains alongside business receipts file ITR-3.",
    };
  }

  if (
    input.hasPresumptive44ADOr44ADA &&
    input.isResident &&
    !input.totalIncomeOver50L &&
    !input.hasForeignAssetsOrIncome &&
    !input.hasCapitalGainsOrMultipleHomes
  ) {
    const mandatoryForms = input.optingForOldRegime
      ? ["Rule 136 in-return Old Regime option (legacy AY 2026-27: Form 10-IEA)"]
      : [];
    return {
      recommendedForm: "ITR-4 (SUGAM)",
      dueDateLabel: "31 Aug 2027",
      dueDateIso: "2027-08-31",
      mandatoryForms,
      reason:
        "Resident individuals/HUFs up to ₹50 lakh total income declaring presumptive profits u/s 58 (44AD/44ADA/44AE), up to 2 house properties, and s.198 LTCG ≤ ₹1.25L without foreign assets use ITR-4.",
    };
  }

  if (input.hasPresumptive44ADOr44ADA) {
    const mandatoryForms = input.optingForOldRegime
      ? ["Rule 136 in-return Old Regime option (legacy AY 2026-27: Form 10-IEA)"]
      : [];
    if (input.hasForeignAssetsOrIncome) {
      mandatoryForms.push("Schedule FA + Form 44 u/Rule 76 (legacy: Form 67)");
    }
    return {
      recommendedForm: "ITR-3",
      dueDateLabel: "31 Aug 2027",
      dueDateIso: "2027-08-31",
      mandatoryForms,
      reason:
        "Because your income exceeds ₹50 lakh or includes capital gains, NRI status, or foreign assets alongside presumptive income, ITR-3 applies.",
    };
  }

  const canUseItr1 =
    input.entityKind === "individual" &&
    input.isResident &&
    !input.totalIncomeOver50L &&
    !input.hasCapitalGainsOrMultipleHomes &&
    !input.hasForeignAssetsOrIncome;

  if (canUseItr1) {
    return {
      recommendedForm: "ITR-1 (SAHAJ)",
      dueDateLabel: "31 Jul 2027",
      dueDateIso: "2027-07-31",
      mandatoryForms: ["Form 130 / Form 16 + AIS Form 168 reconciliation"],
      reason:
        "Resident individuals with total income up to ₹50 lakh from salary/pension, up to 2 house properties, interest, and s.198 LTCG ≤ ₹1.25L (no STCG/losses/director/unlisted equity) qualify for ITR-1 (Rule 164).",
    };
  }

  const mandatoryForms = ["AIS (Form 168) + Capital Gains Statement"];
  if (input.hasForeignAssetsOrIncome) {
    mandatoryForms.push("Schedule FA + Form 44 u/Rule 76 (legacy AY 2026-27: Form 67)");
  }
  return {
    recommendedForm: "ITR-2",
    dueDateLabel: "31 Jul 2027",
    dueDateIso: "2027-07-31",
    mandatoryForms,
    reason:
      "Individuals/HUFs without business income who have STCG/other LTCG/VDA, s.198 LTCG > ₹1.25L, > ₹50L income (Schedule AL), > 2 house properties, director/unlisted equity, NRI/RNOR status, or foreign assets file ITR-2 (Rule 164).",
  };
}

export interface TdsRateEntry {
  nature: string;
  sec2025: string;
  legacy1961: string;
  rateLabel: string;
  thresholdInrLabel: string;
  note: string;
}

/**
 * Verified Section 393 (Income-tax Act, 2025) & legacy 1961 Act resident TDS rate summary
 * reflecting rationalized FY 2025–26 / FY 2026–27 monetary thresholds.
 */
export const PUBLIC_TDS_RATES_2026: TdsRateEntry[] = [
  {
    nature: "Bank / Co-op / Post Office Interest",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194A",
    rateLabel: "10%",
    thresholdInrLabel: "₹50,000 (₹1,00,000 if 60+)",
    note: "Non-bank interest threshold is ₹10,000/yr.",
  },
  {
    nature: "Professional Fees & Non-employee Director Fee",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194J(1)(a)/(ba)",
    rateLabel: "10%",
    thresholdInrLabel: "₹50,000/yr",
    note: "Annual aggregate threshold raised to ₹50,000 (no limit for director fee).",
  },
  {
    nature: "Technical Services, Call Centre & Film Royalty",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194J(1)(b)/(c)",
    rateLabel: "2%",
    thresholdInrLabel: "₹50,000/yr",
    note: "Applies per FY per deductor.",
  },
  {
    nature: "Commission or Brokerage",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194H",
    rateLabel: "2%",
    thresholdInrLabel: "₹20,000/yr",
    note: "Higher threshold ₹20,000/yr (exempts insurance/securities brokerage specifics).",
  },
  {
    nature: "Contractor / Freelance Work (Individual/HUF vs Others)",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194C",
    rateLabel: "1% / 2%",
    thresholdInrLabel: "₹30,000 single / ₹1,00,000 aggregate",
    note: "1% payee Individual/HUF; 2% company/LLP/firm.",
  },
  {
    nature: "Commercial / Office Rent (Land & Building)",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194I(b)",
    rateLabel: "10%",
    thresholdInrLabel: "₹50,000/month",
    note: "2% for Plant & Machinery u/s 194I(a); monthly trigger replaces old ₹2.4L/yr rule.",
  },
  {
    nature: "Individual / Non-Audit Tenant Residential Rent",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194IB",
    rateLabel: "2%",
    thresholdInrLabel: "Above ₹50,000/month",
    note: "Deduct once in March or last month of tenancy via Form 16C / 26QC.",
  },
  {
    nature: "Purchase of Immovable Property (Resident Seller)",
    sec2025: "Sec 393 (Table)",
    legacy1961: "194IA",
    rateLabel: "1%",
    thresholdInrLabel: "₹50,00,000+",
    note: "1% on total consideration or stamp duty value, whichever is higher (if ≥ ₹50L).",
  },
];

export interface CapitalLossInput {
  stcgInr: number;
  ltcgInr: number;
  stclCurrentAndBroughtForwardInr: number;
  ltclCurrentAndBroughtForwardInr: number;
  filedOnOrBeforeDueDate263: boolean;
}

export interface CapitalLossResult {
  netTaxableStcgInr: number;
  netTaxableLtcgInr: number;
  carryForwardStclInr: number;
  carryForwardLtclInr: number;
  forfeitedLossInr: number;
  explanation: string;
}

/**
 * Deterministic intra-head & inter-head Capital Loss set-off u/s 109–111 (1961 Act Sec 70/74):
 * - STCL sets off against STCG first, then remaining STCL sets off against LTCG.
 * - LTCL sets off strictly against LTCG (never against STCG).
 * - Unabsorbed current-year/BF capital losses carry forward up to 8 years ONLY if return filed by due date.
 */
export function computeCapitalLossSetOff(
  input: CapitalLossInput
): CapitalLossResult {
  const stcg = Math.max(0, Math.round(input.stcgInr));
  const ltcg = Math.max(0, Math.round(input.ltcgInr));
  let remStcl = Math.max(0, Math.round(input.stclCurrentAndBroughtForwardInr));
  let remLtcl = Math.max(0, Math.round(input.ltclCurrentAndBroughtForwardInr));

  // 1. Offset STCL against STCG first
  const stclUsedOnStcg = Math.min(remStcl, stcg);
  const netTaxableStcgInr = stcg - stclUsedOnStcg;
  remStcl -= stclUsedOnStcg;

  // 2. Offset LTCL against LTCG first (preserving STCL versatility? Or LTCL on LTCG preserves broader STCL!)
  const ltclUsedOnLtcg = Math.min(remLtcl, ltcg);
  let netTaxableLtcgInr = ltcg - ltclUsedOnLtcg;
  remLtcl -= ltclUsedOnLtcg;

  // 3. Remaining STCL offsets remaining LTCG
  const stclUsedOnLtcg = Math.min(remStcl, netTaxableLtcgInr);
  netTaxableLtcgInr -= stclUsedOnLtcg;
  remStcl -= stclUsedOnLtcg;

  const totalUnabsorbed = remStcl + remLtcl;
  const carryForwardStclInr = input.filedOnOrBeforeDueDate263 ? remStcl : 0;
  const carryForwardLtclInr = input.filedOnOrBeforeDueDate263 ? remLtcl : 0;
  const forfeitedLossInr = input.filedOnOrBeforeDueDate263 ? 0 : totalUnabsorbed;

  const explanation =
    forfeitedLossInr > 0
      ? `Belated ITR after Sec 263(1) due date forfeits carry-forward of unabsorbed loss (Sec 112/80); only same-year intra-head set-off applies.`
      : totalUnabsorbed > 0
        ? `STCL offsets STCG + LTCG; LTCL offsets LTCG only. Unabsorbed loss carries forward up to 8 tax years.`
        : `All capital losses fully absorbed against gains (LTCL restricted strictly to LTCG).`;

  return {
    netTaxableStcgInr,
    netTaxableLtcgInr,
    carryForwardStclInr,
    carryForwardLtclInr,
    forfeitedLossInr,
    explanation,
  };
}
