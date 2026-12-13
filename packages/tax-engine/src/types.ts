export type TaxRegimeLabel =
  | "new"
  | "old"
  | "either"
  | "special_rules"
  | "check_regime";

export type BreakKind =
  | "deduction"
  | "exemption"
  | "rebate"
  | "credit_refund"
  | "tax_rate"
  | "timing_deferral"
  | "income_calc"
  | "filing";

export type DoneBy = "you" | "employer" | "ca" | "bank_or_broker";

export type DeadlineCode =
  | "mar_31"
  | "jun_15"
  | "jul_31"
  | "aug_31"
  | "oct_31"
  | "anytime";

export interface StatutorySource {
  title: string;
  url: string;
  authority:
    | "Gazette of India"
    | "CBDT / ITD"
    | "Ministry of Finance"
    | "Ministry of MSME"
    | "DPIIT"
    | "Ministry of Labour";
  doc_type:
    | "Bare Act"
    | "Finance Act"
    | "Rules"
    | "Circular / Notification"
    | "Explanatory Memo"
    | "e-Filing Guide";
}

export type EntityType =
  | "Individual"
  | "HUF"
  | "Sole Proprietorship"
  | "MSME / Udyam"
  | "LLP"
  | "Partnership Firm"
  | "Domestic Company"
  | "DPIIT Startup"
  | "NRI"
  | "Trust / RNPO";

export interface TaxBreak {
  id: string;
  slug: string;
  title: string;
  summary: string;
  plain_english?: string;
  status: "active" | "ended" | "check_regime";
  regime: TaxRegimeLabel;
  kind: BreakKind;
  done_by: DoneBy;
  entity_types: EntityType[];
  topics: string[];
  personas: string[];
  act_2025_section: string;
  act_1961_section?: string;
  official_source_url: string;
  sources?: StatutorySource[];
  cap_group_id: string | null;
  max_claim_amount_inr: number | null;
  max_tax_savings_top_slab_inr: number | null;
  amount_label: string;
  deadline_code: DeadlineCode;
  when_to_act?: string;
  last_verified?: string;
  featured_rank?: number;
  calculator_anchor?: string;
  who_qualifies: string[];
  how_to_claim: string[];
  watch_out_for: string[];
  itr_forms?: string[];
  compliance_forms?: string[];
  worked_example?: string;
}

export interface CapGroup {
  id: string;
  label: string;
  shared_limit_inr: number;
  act_2025_ref: string;
  act_1961_ref: string;
  regime_scope: "old" | "new" | "either";
  explanation: string;
}

export interface TaxMyth {
  id: string;
  claim: string;
  verdict: "False" | "Misleading" | "Partially true — strict limits";
  reality: string;
  citation: string;
  topics: string[];
}

export interface CalendarDeadline {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  personas: string[];
}

export interface OfficialUpdateItem {
  id: string;
  fingerprint: string;
  category: "Circular" | "Notification" | "Press Release" | "Act / Rules";
  reference_no: string;
  published_date: string; // YYYY-MM-DD
  title: string;
  summary: string;
  source_url: string;
  impacted_slugs: string[];
  requires_rule_review: boolean;
}

export type AgeTier = "under_60" | "senior_60_to_80" | "super_senior_80_plus";

export interface TaxpayerProfile {
  ageTier: AgeTier;
  grossSalaryInr: number;
  hraReceivedInr: number;
  basicPlusDaInr: number;
  annualRentPaidInr: number;
  isMetroCity: boolean;
  presumptive44ADDigitalTurnoverInr: number;
  presumptive44ADCashTurnoverInr: number;
  presumptive44ADAGrossReceiptsInr: number;
  otherIncomeInr: number;
  stcgEquity111AInr: number;
  ltcgEquity112AInr: number;
  oldRegimeDeductions: {
    sec80C_rawInr: number;
    sec80D_selfInr: number;
    sec80D_parentsInr: number;
    parentsSeniorCitizen: boolean;
    nps80CCD1BInr: number;
    homeLoan24BInr: number;
    eduLoan80EInr: number;
    savingsInterest80TTA_TTBInr: number;
  };
  employerNps80CCD2Inr: number;
  isGovtEmployer?: boolean;
  tdsAndAdvanceTaxPaidInr?: number;
}

export interface RegimeBreakdown {
  regime: "new" | "old";
  grossIncomeInr: number;
  standardDeductionInr: number;
  hraExemptionInr: number;
  presumptiveBusinessIncomeInr: number;
  chapterDeductionsInr: number;
  employerNpsAllowedInr: number;
  normalTaxableIncomeInr: number;
  capitalGainsTaxableInr: number;
  totalTaxableIncomeInr: number;
  slabTaxInr: number;
  rebate156Inr: number;
  marginalReliefInr: number;
  specialCapitalGainsTaxInr: number;
  surchargeInr: number;
  cessInr: number;
  totalTaxPayableInr: number;
  tdsAndAdvanceTaxPaidInr: number;
  netBalancePayableInr: number;
  effectiveRatePct: number;
  marginalSlabRatePct: number;
}

export interface ComparisonResult {
  newRegime: RegimeBreakdown;
  oldRegime: RegimeBreakdown;
  recommendedRegime: "new" | "old" | "tie";
  annualSavingsInr: number;
  hraComputedExemptionInr: number;
  presumptiveComputedInr: {
    sec44ADProfitInr: number;
    sec44ADAProfitInr: number;
    presumptiveTaxSavingsNote: string;
  };
  capitalGainsDetailInr: {
    stcgTaxInr: number;
    ltcgExemptInr: number;
    ltcgTaxableInr: number;
    ltcgTaxInr: number;
  };
  capClampsApplied: Array<{
    field: string;
    enteredInr: number;
    allowedInr: number;
    capInr: number;
  }>;
}

export interface CapConflictGroup {
  capGroup: CapGroup;
  matchedBreaks: Array<
    Pick<TaxBreak, "id" | "slug" | "title" | "max_claim_amount_inr" | "regime">
  >;
  naiveSumClaimInr: number;
  effectiveCapInr: number;
  isOverlapping: boolean;
  overstatedByInr: number;
}

export interface BreakevenResult {
  newRegimeTaxInr: number;
  oldRegimeBaselineTaxInr: number; // Tax in Old Regime with 0 optional Chapter VIII/HRA deductions (only std ded)
  requiredOldDeductionsInr: number | null; // null if New Regime is impossible to beat (e.g. <= ₹12.75L salary where New is ₹0 and Old needs income down to <= ₹5L) -> wait: bringing Old taxable down to ₹5L ALSO makes Old ₹0!
  alwaysNewWins: boolean;
  note: string;
}
