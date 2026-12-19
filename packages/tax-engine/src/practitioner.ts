import { compareRegimes } from "./engine";
import { computeEquityCapitalGains } from "./capital-gains";
import {
  applyOldRegimeRebate,
  computeProgressiveSlabs,
  computeSurcharge,
  getBasicExemptionLimit,
  getOldRegimeSlabs,
  roundToTenSec516,
} from "./slabs-2026";
import type { BreakevenResult, TaxpayerProfile } from "./types";

/**
 * Practitioner Break-Even Finder:
 * Computes the exact minimum Old Regime exemptions + Chapter VIII deductions
 * (HRA + 80C + 80D + NPS + 24(b) + 80E, etc.) needed so Old Regime tax <= New Regime tax.
 */
export function findOldRegimeBreakeven(
  profile: TaxpayerProfile
): BreakevenResult {
  const cmp = compareRegimes(profile);
  const newRegimeTaxInr = cmp.newRegime.totalTaxPayableInr;

  const grossSalary = Math.max(0, profile.grossSalaryInr);
  const rawStcg = Math.max(0, profile.stcgEquity111AInr);
  const rawLtcg = Math.max(0, profile.ltcgEquity112AInr);
  const totalGrossNormal =
    grossSalary +
    cmp.oldRegime.presumptiveBusinessIncomeInr +
    Math.max(0, profile.otherIncomeInr);

  const oldStdDed = Math.min(
    Math.max(0, grossSalary - cmp.hraComputedExemptionInr),
    50_000
  );
  const oldEmployerNps = cmp.oldRegime.employerNpsAllowedInr;
  const maxOptionalBase = Math.max(
    0,
    totalGrossNormal - oldStdDed - oldEmployerNps
  );

  function calcOldTaxWithOptionalDeductions(optDed: number): number {
    const normalTaxable = Math.max(0, maxOptionalBase - optDed);
    const basicUnexhausted = Math.max(
      0,
      getBasicExemptionLimit(profile.ageTier, "old") - normalTaxable
    );
    const cg = computeEquityCapitalGains({
      stcgEquity111AInr: rawStcg,
      ltcgEquity112AInr: rawLtcg,
      unexhaustedBasicExemptionInr: basicUnexhausted,
    });
    const slab = computeProgressiveSlabs(
      normalTaxable,
      getOldRegimeSlabs(profile.ageTier)
    );
    const totalForCliffs = normalTaxable + rawStcg + rawLtcg;
    const rebate = applyOldRegimeRebate(
      normalTaxable,
      slab.tax,
      totalForCliffs,
      cg.stcgTaxInr
    );
    const netCgTax = Math.max(0, cg.totalCapitalGainsTaxInr - rebate.rebateOnStcg);
    const surcharge = computeSurcharge(
      totalForCliffs,
      rebate.taxAfterRebate,
      netCgTax,
      "old",
      normalTaxable,
      profile.ageTier
    );
    const beforeCess =
      rebate.taxAfterRebate + netCgTax + surcharge;
    return beforeCess + beforeCess * 0.04;
  }

  function calcOldTaxRounded(optDed: number): number {
    const unrounded = calcOldTaxWithOptionalDeductions(optDed);
    return roundToTenSec516(Math.round(unrounded));
  }

  const oldRegimeBaselineTaxInr = calcOldTaxRounded(0);

  if (totalGrossNormal === 0) {
    return {
      newRegimeTaxInr,
      oldRegimeBaselineTaxInr,
      requiredOldDeductionsInr: 0,
      alwaysNewWins: false,
      note: "Enter salary, business, or other income to calculate the Old Regime deduction break-even point.",
    };
  }

  if (oldRegimeBaselineTaxInr <= newRegimeTaxInr) {
    return {
      newRegimeTaxInr,
      oldRegimeBaselineTaxInr,
      requiredOldDeductionsInr: 0,
      alwaysNewWins: false,
      note: "Old Regime already matches or beats New Regime even with ₹0 optional deductions.",
    };
  }

  const minPossibleOldTax = calcOldTaxRounded(maxOptionalBase);
  if (minPossibleOldTax > newRegimeTaxInr) {
    return {
      newRegimeTaxInr,
      oldRegimeBaselineTaxInr,
      requiredOldDeductionsInr: null,
      alwaysNewWins: true,
      note: "New Regime remains lower regardless of deductions (e.g., due to higher employer NPS 14% cap or surcharge).",
    };
  }

  // Binary search smallest integer deduction where unrounded Old Regime tax <= New Regime tax
  // (avoids Sec 516 ₹10 rounding skewing break-even downward by ~₹22).
  let low = 0;
  let high = maxOptionalBase;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (calcOldTaxWithOptionalDeductions(mid) <= newRegimeTaxInr) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }

  return {
    newRegimeTaxInr,
    oldRegimeBaselineTaxInr,
    requiredOldDeductionsInr: low,
    alwaysNewWins: false,
    note: `You need at least ₹${low.toLocaleString("en-IN")} in HRA + Old Regime deductions (80C, 80D, NPS, 24(b), etc.) for Old Regime to beat New Regime.`,
  };
}

/**
 * Gratuity exemption quick estimator (Private sector covered under Payment of Gratuity Act or Non-PG Act):
 * Least of: actual received, (15/26 last drawn [PG Act]) or (0.5 * 10-mo avg [Non-PG Act]) * completed years, or ₹20,00,000 lifetime cap.
 */
export function computeGratuityExemption(input: {
  gratuityReceivedInr: number;
  lastMonthlyBasicPlusDaInr: number;
  completedYearsOfService: number;
  isGovtEmployee: boolean;
  coveredUnderGratuityAct?: boolean;
}): { exemptInr: number; taxableInr: number } {
  const received = Math.max(0, input.gratuityReceivedInr);
  if (input.isGovtEmployee) {
    return { exemptInr: received, taxableInr: 0 };
  }
  const factor = (input.coveredUnderGratuityAct ?? true) ? 15 / 26 : 0.5;
  const statutoryFormula = Math.round(
    factor *
      Math.max(0, input.lastMonthlyBasicPlusDaInr) *
      Math.max(0, input.completedYearsOfService)
  );
  const exemptInr = Math.min(received, statutoryFormula, 2_000_000);
  return {
    exemptInr,
    taxableInr: Math.max(0, received - exemptInr),
  };
}

/**
 * Section 80G 10% Adjusted Gross Total Income (AGTI) qualifying ceiling helper.
 */
export function compute80GWithLimit(input: {
  adjustedGrossTotalIncomeInr: number;
  qualifyingDonationInr: number;
  deductionPct: 50 | 100;
}): { eligibleCeilingInr: number; deductibleInr: number } {
  const agti = Math.max(0, input.adjustedGrossTotalIncomeInr);
  const eligibleCeilingInr = Math.round(agti * 0.1);
  const cappedDonation = Math.min(
    Math.max(0, input.qualifyingDonationInr),
    eligibleCeilingInr
  );
  const deductibleInr = Math.round(
    cappedDonation * (input.deductionPct === 100 ? 1 : 0.5)
  );
  return { eligibleCeilingInr, deductibleInr };
}

/**
 * Section 35(e) (2025 Act) / Section 40(b) (1961 Act) — Revised Finance (No. 2) Act, 2024
 * Maximum working-partner remuneration deductible by an LLP or Partnership Firm.
 */
export function computePartnerRemuneration40b(bookProfitInr: number): {
  firstSlabMaxInr: number;
  balanceSlabMaxInr: number;
  totalMaxRemunerationInr: number;
  firmTaxAt312PctSavedInr: number;
} {
  if (bookProfitInr <= 0) {
    return {
      firstSlabMaxInr: 300_000,
      balanceSlabMaxInr: 0,
      totalMaxRemunerationInr: 300_000,
      firmTaxAt312PctSavedInr: Math.round(300_000 * 0.312),
    };
  }

  const firstSlice = Math.min(bookProfitInr, 600_000);
  const firstSlabMaxInr = Math.max(300_000, Math.round(firstSlice * 0.9));
  const balanceSlabMaxInr = Math.round(
    Math.max(0, bookProfitInr - 600_000) * 0.6
  );
  const totalMaxRemunerationInr = firstSlabMaxInr + balanceSlabMaxInr;

  return {
    firstSlabMaxInr,
    balanceSlabMaxInr,
    totalMaxRemunerationInr,
    firmTaxAt312PctSavedInr: Math.round(totalMaxRemunerationInr * 0.312),
  };
}

/**
 * Section 37(2)(g) (2025 Act) / Section 43B(h) (1961 Act)
 * Computes statutory MSMED Act 15/45-day cutoff and flags FY 2026-27 disallowance risk.
 */
export function computeMsme43bhCutoff(input: {
  invoiceDateIso: string;
  hasWrittenAgreement: boolean;
  agreedDays?: number;
  fyCloseIso?: string;
}): {
  effectiveCreditDays: number;
  dueDateIso: string;
  dueBeforeFyClose: boolean;
  guidance: string;
} {
  const fyCloseIso = input.fyCloseIso || "2027-03-31";
  const effectiveCreditDays = input.hasWrittenAgreement
    ? Math.max(1, Math.min(45, Math.round(input.agreedDays ?? 45)))
    : 15;

  const baseMs = Date.parse(`${input.invoiceDateIso}T00:00:00Z`);
  if (Number.isNaN(baseMs)) {
    return {
      effectiveCreditDays,
      dueDateIso: input.invoiceDateIso,
      dueBeforeFyClose: false,
      guidance: "Enter a valid invoice date to compute the MSMED Act payment cutoff.",
    };
  }

  const dueDateIso = new Date(
    baseMs + effectiveCreditDays * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .slice(0, 10);

  const dueBeforeFyClose = dueDateIso <= fyCloseIso;
  const guidance = dueBeforeFyClose
    ? `Statutory due date (${dueDateIso}) falls on or before ${fyCloseIso}. If unpaid by ${fyCloseIso}, deduction is disallowed in FY 2026–27 and deferred to the year of actual payment.`
    : `Statutory due date (${dueDateIso}) falls after ${fyCloseIso}. If paid on or before ${dueDateIso}, FY 2026–27 accrual deduction remains protected even if paid in April.`;

  return {
    effectiveCreditDays,
    dueDateIso,
    dueBeforeFyClose,
    guidance,
  };
}

/**
 * Section 200 (2025 Act) / Section 115BAA (1961 Act) vs. Normal Domestic Company Regime.
 */
export function compareCorporateTax115baa(input: {
  taxableProfitInr: number;
  turnoverBelow400Cr: boolean;
}): {
  tax115baaInr: number;
  effectiveRate115baaPct: number;
  normalTaxInr: number;
  effectiveRateNormalPct: number;
  recommended: "115baa" | "normal" | "tie";
  savingsInr: number;
} {
  const profit = Math.max(0, input.taxableProfitInr);

  // 115BAA: 22% base + 10% flat surcharge + 4% cess = 25.168%
  const base115 = profit * 0.22;
  const sur115 = base115 * 0.1;
  const tax115baaInr = Math.round((base115 + sur115) * 1.04);

  // Normal: 25% (turnover <= 400 Cr) or 30%; surcharge 0% <= 1Cr, 7% (1Cr-10Cr), 12% > 10Cr
  const baseRate = input.turnoverBelow400Cr ? 0.25 : 0.3;
  const baseNorm = profit * baseRate;
  let surRate = 0;
  if (profit > 100_000_000) surRate = 0.12;
  else if (profit > 10_000_000) surRate = 0.07;
  const surNorm = baseNorm * surRate;
  const normalTaxInr = Math.round((baseNorm + surNorm) * 1.04);

  let recommended: "115baa" | "normal" | "tie" = "tie";
  if (tax115baaInr < normalTaxInr) recommended = "115baa";
  else if (normalTaxInr < tax115baaInr) recommended = "normal";

  return {
    tax115baaInr,
    effectiveRate115baaPct:
      profit > 0 ? Number(((tax115baaInr / profit) * 100).toFixed(2)) : 0,
    normalTaxInr,
    effectiveRateNormalPct:
      profit > 0 ? Number(((normalTaxInr / profit) * 100).toFixed(2)) : 0,
    recommended,
    savingsInr: Math.abs(tax115baaInr - normalTaxInr),
  };
}
