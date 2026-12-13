import { describe, expect, it } from "vitest";
import { compareRegimes } from "../src/index";
import type { TaxpayerProfile } from "../src/index";

function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function makeBaseProfile(
  overrides: Partial<TaxpayerProfile> = {}
): TaxpayerProfile {
  return {
    ageTier: "under_60",
    grossSalaryInr: 0,
    hraReceivedInr: 0,
    basicPlusDaInr: 0,
    annualRentPaidInr: 0,
    isMetroCity: false,
    presumptive44ADDigitalTurnoverInr: 0,
    presumptive44ADCashTurnoverInr: 0,
    presumptive44ADAGrossReceiptsInr: 0,
    otherIncomeInr: 0,
    stcgEquity111AInr: 0,
    ltcgEquity112AInr: 0,
    oldRegimeDeductions: {
      sec80C_rawInr: 0,
      sec80D_selfInr: 0,
      sec80D_parentsInr: 0,
      parentsSeniorCitizen: false,
      nps80CCD1BInr: 0,
      homeLoan24BInr: 0,
      eduLoan80EInr: 0,
      savingsInterest80TTA_TTBInr: 0,
    },
    employerNps80CCD2Inr: 0,
    ...overrides,
  };
}

describe("Seeded property & fuzz invariants across 2,500 cases", () => {
  it("preserves tax monotonicity, Sec 516 ₹10 rounding, and Section 123 ₹1.5L cap", () => {
    const rng = createSeededRng(2026_04_01);

    for (let i = 0; i < 2500; i++) {
      const salary = Math.round(rng() * 6_500_000);
      const basic = Math.round(salary * 0.45);
      const stcg = rng() > 0.7 ? Math.round(rng() * 800_000) : 0;
      const ltcg = rng() > 0.7 ? Math.round(rng() * 800_000) : 0;
      const sec80c = Math.round(rng() * 250_000);

      const base = makeBaseProfile({
        ageTier: rng() > 0.85 ? "senior_60_to_80" : "under_60",
        grossSalaryInr: salary,
        basicPlusDaInr: basic,
        hraReceivedInr: Math.round(basic * 0.4),
        annualRentPaidInr: Math.round(basic * 0.35),
        isMetroCity: rng() > 0.5,
        stcgEquity111AInr: stcg,
        ltcgEquity112AInr: ltcg,
        oldRegimeDeductions: {
          sec80C_rawInr: sec80c,
          sec80D_selfInr: 0,
          sec80D_parentsInr: 0,
          parentsSeniorCitizen: false,
          nps80CCD1BInr: 0,
          homeLoan24BInr: 0,
          eduLoan80EInr: 0,
          savingsInterest80TTA_TTBInr: 0,
        },
      });

      const higher = makeBaseProfile({
        ...base,
        grossSalaryInr: salary + 10_000,
        basicPlusDaInr: basic + 4_500,
      });

      const r1 = compareRegimes(base);
      const r2 = compareRegimes(higher);

      // Monotonicity: higher income cannot yield lower payable tax (₹10 rounding tolerance)
      expect(r2.newRegime.totalTaxPayableInr).toBeGreaterThanOrEqual(
        r1.newRegime.totalTaxPayableInr - 10
      );
      expect(r2.oldRegime.totalTaxPayableInr).toBeGreaterThanOrEqual(
        r1.oldRegime.totalTaxPayableInr - 10
      );

      // Non-negativity & Sec 516 ₹10 rounding
      expect(r1.newRegime.totalTaxPayableInr).toBeGreaterThanOrEqual(0);
      expect(r1.oldRegime.totalTaxPayableInr).toBeGreaterThanOrEqual(0);
      expect(r1.newRegime.totalTaxPayableInr % 10).toBe(0);
      expect(r1.oldRegime.totalTaxPayableInr % 10).toBe(0);

      // Sec 123 (80C) cap never exceeds ₹1.5L
      expect(r1.oldRegime.chapterDeductionsInr).toBeLessThanOrEqual(150_000);
    }
  });
});
