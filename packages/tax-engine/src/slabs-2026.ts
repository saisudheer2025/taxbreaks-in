import type { AgeTier } from "./types";

interface SlabBand {
  upTo: number;
  rate: number;
}

export const NEW_REGIME_SLABS_2026: SlabBand[] = [
  { upTo: 400_000, rate: 0 },
  { upTo: 800_000, rate: 0.05 },
  { upTo: 1_200_000, rate: 0.1 },
  { upTo: 1_600_000, rate: 0.15 },
  { upTo: 2_000_000, rate: 0.2 },
  { upTo: 2_400_000, rate: 0.25 },
  { upTo: Infinity, rate: 0.3 },
];

/**
 * Section 516 (2025 Act) / Section 288B (1961 Act):
 * Round amount payable/refundable or total income to nearest ₹10 (half-up at 5).
 */
export function roundToTenSec516(amountInr: number): number {
  const floored = Math.floor(Math.max(0, amountInr));
  const remainder = floored % 10;
  return remainder >= 5 ? floored + (10 - remainder) : floored - remainder;
}

export function getOldRegimeSlabs(ageTier: AgeTier): SlabBand[] {
  if (ageTier === "super_senior_80_plus") {
    return [
      { upTo: 500_000, rate: 0 },
      { upTo: 1_000_000, rate: 0.2 },
      { upTo: Infinity, rate: 0.3 },
    ];
  }
  if (ageTier === "senior_60_to_80") {
    return [
      { upTo: 300_000, rate: 0 },
      { upTo: 500_000, rate: 0.05 },
      { upTo: 1_000_000, rate: 0.2 },
      { upTo: Infinity, rate: 0.3 },
    ];
  }
  return [
    { upTo: 250_000, rate: 0 },
    { upTo: 500_000, rate: 0.05 },
    { upTo: 1_000_000, rate: 0.2 },
    { upTo: Infinity, rate: 0.3 },
  ];
}

export function computeProgressiveSlabs(
  taxableIncome: number,
  slabs: SlabBand[]
): { tax: number; marginalRatePct: number } {
  const income = Math.max(0, taxableIncome);
  let prev = 0;
  let tax = 0;
  let marginalRatePct = 0;

  for (const band of slabs) {
    if (income <= prev) break;
    const taxableInBand = Math.min(income, band.upTo) - prev;
    tax += taxableInBand * band.rate;
    marginalRatePct = band.rate * 100;
    prev = band.upTo;
  }

  return { tax: Math.round(tax), marginalRatePct };
}

export function getBasicExemptionLimit(
  ageTier: AgeTier,
  regime: "new" | "old"
): number {
  if (regime === "new") return 400_000;
  if (ageTier === "super_senior_80_plus") return 500_000;
  if (ageTier === "senior_60_to_80") return 300_000;
  return 250_000;
}

/**
 * Section 156 (earlier 87A) rebate + marginal relief (New Regime FY 2026-27)
 * Per Income-tax Act, 2025 Section 156(2)-(3) & Section 198(7):
 * - Eligibility checks Total Income (normal + equity CG) <= ₹12,00,000.
 * - Rebate/marginal relief applies strictly against slab tax computed u/s 202(1) and cannot offset Sec 196/197/198/194 special-rate tax.
 */
export function applyNewRegimeRebateAndRelief(
  normalTaxableIncome: number,
  slabTax: number,
  totalIncomeFor156 = normalTaxableIncome,
  _stcg111ATax = 0
): { rebate: number; marginalRelief: number; taxAfterRebate: number } {
  void _stcg111ATax;
  const effectiveTotalIncome = Math.max(normalTaxableIncome, totalIncomeFor156);

  if (effectiveTotalIncome <= 1_200_000) {
    const rebate = Math.min(slabTax, 60_000);
    return {
      rebate,
      marginalRelief: 0,
      taxAfterRebate: Math.max(0, slabTax - rebate),
    };
  }

  const excessIncome = effectiveTotalIncome - 1_200_000;
  if (slabTax > excessIncome) {
    const marginalRelief = Math.min(slabTax, slabTax - excessIncome);
    return {
      rebate: 0,
      marginalRelief,
      taxAfterRebate: Math.max(0, slabTax - marginalRelief),
    };
  }

  return { rebate: 0, marginalRelief: 0, taxAfterRebate: slabTax };
}

/**
 * Section 156(1) (earlier 87A) rebate (Old Regime FY 2026-27)
 * - Resident total income <= ₹5,00,000 -> rebate up to ₹12,500 against slab tax + Sec 196 STCG tax (excludes Sec 198 LTCG).
 */
export function applyOldRegimeRebate(
  normalTaxableIncome: number,
  slabTax: number,
  totalIncomeFor156 = normalTaxableIncome,
  stcg111ATax = 0
): { rebate: number; rebateOnStcg: number; taxAfterRebate: number } {
  const effectiveTotalIncome = Math.max(normalTaxableIncome, totalIncomeFor156);
  if (effectiveTotalIncome <= 500_000) {
    const totalEligibleRebate = Math.min(slabTax + Math.max(0, stcg111ATax), 12_500);
    const rebateOnSlab = Math.min(slabTax, totalEligibleRebate);
    const rebateOnStcg = Math.min(
      Math.max(0, stcg111ATax),
      Math.max(0, totalEligibleRebate - rebateOnSlab)
    );
    return {
      rebate: totalEligibleRebate,
      rebateOnStcg,
      taxAfterRebate: Math.max(0, slabTax - rebateOnSlab),
    };
  }
  return { rebate: 0, rebateOnStcg: 0, taxAfterRebate: slabTax };
}

function getIndividualSurchargeRates(
  totalTaxableIncome: number,
  normalTaxableIncome: number,
  regime: "new" | "old"
): { normalRate: number; cgRate: number } {
  if (totalTaxableIncome <= 5_000_000) return { normalRate: 0, cgRate: 0 };

  // Per Finance Act, 2026 First Schedule Part I-B Paragraph F (Table 1):
  // 25%/37% applies only when income EXCLUDING Sec 196/197/198 capital gains exceeds ₹2Cr / ₹5Cr.
  let normalRate = 0.1;
  if (normalTaxableIncome > 50_000_000) {
    normalRate = regime === "new" ? 0.25 : 0.37;
  } else if (normalTaxableIncome > 20_000_000) {
    normalRate = 0.25;
  } else if (totalTaxableIncome > 10_000_000) {
    normalRate = 0.15;
  }

  const cgRate =
    totalTaxableIncome > 10_000_000 ? 0.15 : 0.1;
  return { normalRate, cgRate };
}

/**
 * Computes Individual / HUF Surcharge with exact statutory Marginal Relief (Wn = Un + Vn)
 * at ₹50L, ₹1Cr, ₹2Cr, and ₹5Cr thresholds per Finance Act, 2026 First Schedule.
 */
export function computeSurcharge(
  totalTaxableIncome: number,
  normalTaxAfterRebate: number,
  capitalGainsTax: number,
  regime: "new" | "old",
  normalTaxableIncome = totalTaxableIncome,
  ageTier: AgeTier = "under_60"
): number {
  if (totalTaxableIncome <= 5_000_000) return 0;

  const { normalRate, cgRate } = getIndividualSurchargeRates(
    totalTaxableIncome,
    normalTaxableIncome,
    regime
  );
  const rawSurcharge = Math.round(
    normalTaxAfterRebate * normalRate + capitalGainsTax * cgRate
  );
  const rawTotalBeforeCess = normalTaxAfterRebate + capitalGainsTax + rawSurcharge;

  // Determine the immediately crossed surcharge threshold
  // Note: ₹2Cr / ₹5Cr tier escalation applies strictly to normalTaxableIncome, while CG stays capped at 15% on both sides.
  if (normalTaxableIncome > 20_000_000) {
    const threshold = normalTaxableIncome > 50_000_000 ? 50_000_000 : 20_000_000;
    const excessNormal = normalTaxableIncome - threshold;
    const slabs = regime === "new" ? NEW_REGIME_SLABS_2026 : getOldRegimeSlabs(ageTier);
    const baseNormalAtThreshold = computeProgressiveSlabs(threshold, slabs).tax;
    const ratesAtThreshold = getIndividualSurchargeRates(
      threshold,
      threshold,
      regime
    );
    const normalSurchargeAtThreshold = Math.round(
      baseNormalAtThreshold * ratesAtThreshold.normalRate
    );
    const maxNormalWithSurcharge =
      baseNormalAtThreshold + normalSurchargeAtThreshold + excessNormal;
    const rawNormalWithSurcharge = normalTaxAfterRebate + Math.round(normalTaxAfterRebate * normalRate);
    const cappedNormalSurcharge =
      rawNormalWithSurcharge > maxNormalWithSurcharge
        ? Math.max(0, maxNormalWithSurcharge - normalTaxAfterRebate)
        : Math.round(normalTaxAfterRebate * normalRate);
    return Math.round(cappedNormalSurcharge + capitalGainsTax * cgRate);
  }

  let threshold: number | null = null;
  if (totalTaxableIncome > 10_000_000) threshold = 10_000_000;
  else if (totalTaxableIncome > 5_000_000) threshold = 5_000_000;

  if (!threshold) return rawSurcharge;

  // Evaluate tax + surcharge at the threshold (splitting excess proportionally / normal income first)
  const excessTotal = totalTaxableIncome - threshold;
  const normalAtThreshold = Math.max(0, Math.min(normalTaxableIncome, threshold));
  const cgExcessAtThreshold = Math.max(0, excessTotal - (normalTaxableIncome - normalAtThreshold));
  const slabs = regime === "new" ? NEW_REGIME_SLABS_2026 : getOldRegimeSlabs(ageTier);
  const baseNormalAtThreshold = computeProgressiveSlabs(normalAtThreshold, slabs).tax;
  const cgTaxReduction =
    totalTaxableIncome > normalTaxableIncome && totalTaxableIncome - normalTaxableIncome > 0
      ? Math.round(
          capitalGainsTax *
            Math.min(1, cgExcessAtThreshold / (totalTaxableIncome - normalTaxableIncome))
        )
      : 0;
  const cgTaxAtThreshold = Math.max(0, capitalGainsTax - cgTaxReduction);
  const ratesAtThreshold = getIndividualSurchargeRates(
    threshold,
    normalAtThreshold,
    regime
  );
  const surchargeAtThreshold = Math.round(
    baseNormalAtThreshold * ratesAtThreshold.normalRate +
      cgTaxAtThreshold * ratesAtThreshold.cgRate
  );
  const maxAllowedBeforeCess =
    baseNormalAtThreshold + cgTaxAtThreshold + surchargeAtThreshold + excessTotal;

  if (rawTotalBeforeCess > maxAllowedBeforeCess) {
    const cappedSurcharge = Math.max(
      0,
      maxAllowedBeforeCess - (normalTaxAfterRebate + capitalGainsTax)
    );
    return Math.round(cappedSurcharge);
  }

  return rawSurcharge;
}
