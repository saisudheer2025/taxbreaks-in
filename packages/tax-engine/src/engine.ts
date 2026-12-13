import { computeEquityCapitalGains } from "./capital-gains";
import { computeHraExemption } from "./hra";
import { computePresumptiveIncome } from "./presumptive";
import {
  NEW_REGIME_SLABS_2026,
  applyNewRegimeRebateAndRelief,
  applyOldRegimeRebate,
  computeProgressiveSlabs,
  computeSurcharge,
  getBasicExemptionLimit,
  getOldRegimeSlabs,
  roundToTenSec516,
} from "./slabs-2026";
import type {
  ComparisonResult,
  RegimeBreakdown,
  TaxpayerProfile,
} from "./types";

export const DEFAULT_TAXPAYER_PROFILE: TaxpayerProfile = {
  ageTier: "under_60",
  grossSalaryInr: 1_500_000,
  hraReceivedInr: 0,
  basicPlusDaInr: 0,
  annualRentPaidInr: 0,
  isMetroCity: true,
  presumptive44ADDigitalTurnoverInr: 0,
  presumptive44ADCashTurnoverInr: 0,
  presumptive44ADAGrossReceiptsInr: 0,
  otherIncomeInr: 0,
  stcgEquity111AInr: 0,
  ltcgEquity112AInr: 0,
  oldRegimeDeductions: {
    sec80C_rawInr: 150_000,
    sec80D_selfInr: 25_000,
    sec80D_parentsInr: 0,
    parentsSeniorCitizen: false,
    nps80CCD1BInr: 0,
    homeLoan24BInr: 0,
    eduLoan80EInr: 0,
    savingsInterest80TTA_TTBInr: 0,
  },
  employerNps80CCD2Inr: 0,
  tdsAndAdvanceTaxPaidInr: 0,
};

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(value, max));
}

export function compareRegimes(profile: TaxpayerProfile): ComparisonResult {
  const grossSalary = Math.max(0, profile.grossSalaryInr);
  const otherIncome = Math.max(0, profile.otherIncomeInr);

  const hraComputedExemptionInr = computeHraExemption({
    hraReceivedInr: profile.hraReceivedInr,
    basicPlusDaInr: profile.basicPlusDaInr,
    annualRentPaidInr: profile.annualRentPaidInr,
    isMetroCity: profile.isMetroCity,
  });

  const presumptiveComputedInr = computePresumptiveIncome({
    digitalTurnover44ADInr: profile.presumptive44ADDigitalTurnoverInr,
    cashTurnover44ADInr: profile.presumptive44ADCashTurnoverInr,
    grossReceipts44ADAInr: profile.presumptive44ADAGrossReceiptsInr,
  });

  const rawStcg = Math.max(0, profile.stcgEquity111AInr);
  const rawLtcg = Math.max(0, profile.ltcgEquity112AInr);
  const taxPaidCreditInr = Math.max(
    0,
    Math.round(profile.tdsAndAdvanceTaxPaidInr ?? 0)
  );

  const totalGrossNormalIncome =
    grossSalary + presumptiveComputedInr.totalPresumptiveIncomeInr + otherIncome;
  const totalGrossIncludingCG = totalGrossNormalIncome + rawStcg + rawLtcg;

  // --- Shared-Cap Clamping for Old Regime Deductions ---
  const capClampsApplied: ComparisonResult["capClampsApplied"] = [];
  const d = profile.oldRegimeDeductions;

  const allowed80C = clamp(d.sec80C_rawInr, 150_000);
  if (d.sec80C_rawInr > 150_000) {
    capClampsApplied.push({
      field: "Section 123 / 80C basket",
      enteredInr: d.sec80C_rawInr,
      allowedInr: allowed80C,
      capInr: 150_000,
    });
  }

  const self80DCap = profile.ageTier === "under_60" ? 25_000 : 50_000;
  const allowed80DSelf = clamp(d.sec80D_selfInr, self80DCap);
  if (d.sec80D_selfInr > self80DCap) {
    capClampsApplied.push({
      field: "Section 126 / 80D (Self & family)",
      enteredInr: d.sec80D_selfInr,
      allowedInr: allowed80DSelf,
      capInr: self80DCap,
    });
  }

  const parents80DCap = d.parentsSeniorCitizen ? 50_000 : 25_000;
  const allowed80DParents = clamp(d.sec80D_parentsInr, parents80DCap);
  if (d.sec80D_parentsInr > parents80DCap) {
    capClampsApplied.push({
      field: "Section 126 / 80D (Parents)",
      enteredInr: d.sec80D_parentsInr,
      allowedInr: allowed80DParents,
      capInr: parents80DCap,
    });
  }

  const allowed80CCD1B = clamp(d.nps80CCD1BInr, 50_000);
  const allowed24B = clamp(d.homeLoan24BInr, 200_000);
  const allowed80E = Math.max(0, d.eduLoan80EInr);
  const savingsCap = profile.ageTier === "under_60" ? 10_000 : 50_000;
  const allowed80TTA_TTB = clamp(d.savingsInterest80TTA_TTBInr, savingsCap);

  const oldChapterDeductions =
    allowed80C +
    allowed80DSelf +
    allowed80DParents +
    allowed80CCD1B +
    allowed24B +
    allowed80E +
    allowed80TTA_TTB;

  // Employer NPS 80CCD(2): up to 14% of Basic+DA in New, 10% (14% if Central/State Govt) in Old.
  // When Basic+DA is omitted (0), cap conservatively using grossSalaryInr so Basic+DA=0 never grants an unlimited deduction.
  const rawEmployerNps = Math.max(0, profile.employerNps80CCD2Inr);
  const salaryBaseForNps =
    profile.basicPlusDaInr > 0 ? profile.basicPlusDaInr : grossSalary;
  const oldEmployerNpsRate = profile.isGovtEmployer ? 0.14 : 0.1;
  const newEmployerNpsCap = salaryBaseForNps * 0.14;
  const oldEmployerNpsCap = salaryBaseForNps * oldEmployerNpsRate;

  // --- NEW TAX REGIME ---
  const newStdDed = Math.min(grossSalary, 75_000);
  const newEmployerNps = Math.round(Math.min(rawEmployerNps, newEmployerNpsCap));
  const newNormalTaxable = Math.max(
    0,
    totalGrossNormalIncome - newStdDed - newEmployerNps
  );
  const newBasicUnexhausted = Math.max(
    0,
    getBasicExemptionLimit(profile.ageTier, "new") - newNormalTaxable
  );
  const cgNew = computeEquityCapitalGains({
    stcgEquity111AInr: rawStcg,
    ltcgEquity112AInr: rawLtcg,
    unexhaustedBasicExemptionInr: newBasicUnexhausted,
  });
  const newSlabResult = computeProgressiveSlabs(
    newNormalTaxable,
    NEW_REGIME_SLABS_2026
  );
  // Statutory Total Income for Section 156 (87A) & Surcharge cliffs includes raw CG prior to basic/₹1.25L exemptions
  const newTotalIncomeForCliffs = newNormalTaxable + rawStcg + rawLtcg;
  const newRebate = applyNewRegimeRebateAndRelief(
    newNormalTaxable,
    newSlabResult.tax,
    newTotalIncomeForCliffs,
    cgNew.stcgTaxInr
  );
  const newTotalTaxable =
    newNormalTaxable + cgNew.stcgTaxableInr + cgNew.ltcgTaxableInr;
  const newSurcharge = computeSurcharge(
    newTotalIncomeForCliffs,
    newRebate.taxAfterRebate,
    cgNew.totalCapitalGainsTaxInr,
    "new",
    newNormalTaxable,
    profile.ageTier
  );
  const newBeforeCess =
    newRebate.taxAfterRebate + cgNew.totalCapitalGainsTaxInr + newSurcharge;
  const newCess = Math.round(newBeforeCess * 0.04);
  const newTotalPayable = roundToTenSec516(newBeforeCess + newCess);

  const newRegime: RegimeBreakdown = {
    regime: "new",
    grossIncomeInr: totalGrossIncludingCG,
    standardDeductionInr: newStdDed,
    hraExemptionInr: 0,
    presumptiveBusinessIncomeInr: presumptiveComputedInr.totalPresumptiveIncomeInr,
    chapterDeductionsInr: 0,
    employerNpsAllowedInr: newEmployerNps,
    normalTaxableIncomeInr: newNormalTaxable,
    capitalGainsTaxableInr: cgNew.stcgTaxableInr + cgNew.ltcgTaxableInr,
    totalTaxableIncomeInr: newTotalTaxable,
    slabTaxInr: newSlabResult.tax,
    rebate156Inr: newRebate.rebate,
    marginalReliefInr: newRebate.marginalRelief,
    specialCapitalGainsTaxInr: cgNew.totalCapitalGainsTaxInr,
    surchargeInr: newSurcharge,
    cessInr: newCess,
    totalTaxPayableInr: newTotalPayable,
    tdsAndAdvanceTaxPaidInr: taxPaidCreditInr,
    netBalancePayableInr: newTotalPayable - taxPaidCreditInr,
    effectiveRatePct:
      totalGrossIncludingCG > 0
        ? Number(((newTotalPayable / totalGrossIncludingCG) * 100).toFixed(2))
        : 0,
    marginalSlabRatePct: newSlabResult.marginalRatePct,
  };

  // --- OLD TAX REGIME ---
  const oldStdDed = Math.min(Math.max(0, grossSalary - hraComputedExemptionInr), 50_000);
  const oldEmployerNps = Math.round(Math.min(rawEmployerNps, oldEmployerNpsCap));
  const oldNormalTaxable = Math.max(
    0,
    totalGrossNormalIncome -
      hraComputedExemptionInr -
      oldStdDed -
      oldChapterDeductions -
      oldEmployerNps
  );
  const oldBasicUnexhausted = Math.max(
    0,
    getBasicExemptionLimit(profile.ageTier, "old") - oldNormalTaxable
  );
  const cgOld = computeEquityCapitalGains({
    stcgEquity111AInr: rawStcg,
    ltcgEquity112AInr: rawLtcg,
    unexhaustedBasicExemptionInr: oldBasicUnexhausted,
  });
  const oldSlabResult = computeProgressiveSlabs(
    oldNormalTaxable,
    getOldRegimeSlabs(profile.ageTier)
  );
  const oldTotalIncomeForCliffs = oldNormalTaxable + rawStcg + rawLtcg;
  const oldRebate = applyOldRegimeRebate(
    oldNormalTaxable,
    oldSlabResult.tax,
    oldTotalIncomeForCliffs,
    cgOld.stcgTaxInr
  );
  const oldNetCgTax = Math.max(0, cgOld.totalCapitalGainsTaxInr - oldRebate.rebateOnStcg);
  const oldTotalTaxable =
    oldNormalTaxable + cgOld.stcgTaxableInr + cgOld.ltcgTaxableInr;
  const oldSurcharge = computeSurcharge(
    oldTotalIncomeForCliffs,
    oldRebate.taxAfterRebate,
    oldNetCgTax,
    "old",
    oldNormalTaxable,
    profile.ageTier
  );
  const oldBeforeCess =
    oldRebate.taxAfterRebate + oldNetCgTax + oldSurcharge;
  const oldCess = Math.round(oldBeforeCess * 0.04);
  const oldTotalPayable = roundToTenSec516(oldBeforeCess + oldCess);

  const oldRegime: RegimeBreakdown = {
    regime: "old",
    grossIncomeInr: totalGrossIncludingCG,
    standardDeductionInr: oldStdDed,
    hraExemptionInr: hraComputedExemptionInr,
    presumptiveBusinessIncomeInr: presumptiveComputedInr.totalPresumptiveIncomeInr,
    chapterDeductionsInr: oldChapterDeductions,
    employerNpsAllowedInr: oldEmployerNps,
    normalTaxableIncomeInr: oldNormalTaxable,
    capitalGainsTaxableInr: cgOld.stcgTaxableInr + cgOld.ltcgTaxableInr,
    totalTaxableIncomeInr: oldTotalTaxable,
    slabTaxInr: oldSlabResult.tax,
    rebate156Inr: oldRebate.rebate,
    marginalReliefInr: 0,
    specialCapitalGainsTaxInr: oldNetCgTax,
    surchargeInr: oldSurcharge,
    cessInr: oldCess,
    totalTaxPayableInr: oldTotalPayable,
    tdsAndAdvanceTaxPaidInr: taxPaidCreditInr,
    netBalancePayableInr: oldTotalPayable - taxPaidCreditInr,
    effectiveRatePct:
      totalGrossIncludingCG > 0
        ? Number(((oldTotalPayable / totalGrossIncludingCG) * 100).toFixed(2))
        : 0,
    marginalSlabRatePct: oldSlabResult.marginalRatePct,
  };

  let recommendedRegime: "new" | "old" | "tie" = "tie";
  if (newTotalPayable < oldTotalPayable) recommendedRegime = "new";
  else if (oldTotalPayable < newTotalPayable) recommendedRegime = "old";

  const activeCg = recommendedRegime === "old" ? cgOld : cgNew;

  return {
    newRegime,
    oldRegime,
    recommendedRegime,
    annualSavingsInr: Math.abs(newTotalPayable - oldTotalPayable),
    hraComputedExemptionInr,
    presumptiveComputedInr,
    capitalGainsDetailInr: {
      stcgTaxInr: activeCg.stcgTaxInr,
      ltcgExemptInr: activeCg.ltcgExemptInr,
      ltcgTaxableInr: activeCg.ltcgTaxableInr,
      ltcgTaxInr: activeCg.ltcgTaxInr,
    },
    capClampsApplied,
  };
}
