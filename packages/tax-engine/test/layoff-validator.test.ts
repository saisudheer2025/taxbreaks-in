import { describe, expect, it } from "vitest";
import {
  assertNoPiiOrInvalidYear,
  compareRegimes,
  computeHraExemption,
  computeLayoffExitPackage,
  TaxInputValidationError,
} from "../src/index";
import type { TaxpayerProfile } from "../src/index";

describe("Layoff exit package & PII/year validator", () => {
  it("computes layoff termination package including <5yr EPF contraction exemption", () => {
    const res = computeLayoffExitPackage({
      severanceOrExGratiaInr: 400_000,
      gratuityReceivedInr: 350_000,
      coveredUnderGratuityAct: true,
      monthlySalaryBasicPlusDaInr: 100_000,
      completedYearsOfService: 4,
      leaveEncashmentReceivedInr: 250_000,
      earnedLeaveDaysUnavailed: 60,
      retrenchmentCompensationInr: 250_000,
      isIndustrialDisputesWorkman: true,
      vrsCompensationInr: 0,
      epfWithdrawalInr: 320_000,
      epfServiceFiveOrMoreYears: false,
      terminatedDueToLayoffOrContraction: true,
    });

    // PG Act cap: 15/26 * 100000 * 4 = 230,769
    expect(res.exemptGratuityInr).toBe(230_769);
    expect(res.taxableGratuityInr).toBe(119_231);
    // Leave encashment: 60/30 * 100000 = 200,000
    expect(res.exemptLeaveEncashmentInr).toBe(200_000);
    expect(res.taxableLeaveEncashmentInr).toBe(50_000);
    // Retrenchment: 15/26 * 100000 * 4 = 230,769 (< 500,000 notified cap)
    expect(res.exemptRetrenchmentInr).toBe(230_769);
    // EPF < 5yr is exempt u/Schedule XI Para 8(1)(b)
    expect(res.epfTaxableBalanceInr).toBe(0);
    expect(res.epfTdsExpected10PctInr).toBe(0);
    expect(res.totalExemptExitInr).toBeGreaterThan(900_000);
  });

  it("applies Rule 279 8-metro 50% HRA cap cleanly", () => {
    for (const city of [
      "Mumbai",
      "Kolkata",
      "Delhi",
      "Chennai",
      "Hyderabad",
      "Pune",
      "Ahmedabad",
      "Bengaluru",
      "Bangalore",
    ]) {
      expect(
        computeHraExemption({
          hraReceivedInr: 600_000,
          basicPlusDaInr: 1_000_000,
          annualRentPaidInr: 700_000,
          city,
        })
      ).toBe(500_000);
    }

    expect(
      computeHraExemption({
        hraReceivedInr: 600_000,
        basicPlusDaInr: 1_000_000,
        annualRentPaidInr: 700_000,
        city: "Jaipur",
      })
    ).toBe(400_000);
  });

  it("rejects PAN, TAN, Aadhaar, sensitive keys, and invalid AY 2027-28 labels", () => {
    expect(() =>
      assertNoPiiOrInvalidYear({ note: "My PAN is ABCDE1234F" })
    ).toThrow(TaxInputValidationError);

    expect(() =>
      assertNoPiiOrInvalidYear({ employer: "BLRA12345B" })
    ).toThrow(/TAN/);

    expect(() =>
      assertNoPiiOrInvalidYear({ id: "2345 6789 0123" })
    ).toThrow(/Aadhaar/);

    expect(() =>
      assertNoPiiOrInvalidYear({ pan: "redacted" })
    ).toThrow(/identifiers/);

    expect(() =>
      assertNoPiiOrInvalidYear({ yearLabel: "AY 2027-28" })
    ).toThrow(/Tax Year 2026-27/);

    expect(() =>
      assertNoPiiOrInvalidYear({
        taxYear: "2026-27",
        employerAlias: "EMPLOYER-01",
        grossSalaryInr: 1_450_000,
      })
    ).not.toThrow();
  });

  it("runs end-to-end regime comparison cleanly with sanitized input", () => {
    const cleanInput: TaxpayerProfile = assertNoPiiOrInvalidYear({
      ageTier: "under_60",
      grossSalaryInr: 1_800_000,
      hraReceivedInr: 360_000,
      basicPlusDaInr: 900_000,
      annualRentPaidInr: 420_000,
      isMetroCity: true,
      presumptive44ADDigitalTurnoverInr: 0,
      presumptive44ADCashTurnoverInr: 0,
      presumptive44ADAGrossReceiptsInr: 0,
      otherIncomeInr: 10_000,
      stcgEquity111AInr: 0,
      ltcgEquity112AInr: 0,
      oldRegimeDeductions: {
        sec80C_rawInr: 150_000,
        sec80D_selfInr: 25_000,
        sec80D_parentsInr: 50_000,
        parentsSeniorCitizen: true,
        nps80CCD1BInr: 50_000,
        homeLoan24BInr: 0,
        eduLoan80EInr: 0,
        savingsInterest80TTA_TTBInr: 10_000,
      },
      employerNps80CCD2Inr: 90_000,
    });
    const result = compareRegimes(cleanInput);
    expect(result.newRegime.totalTaxPayableInr).toBeGreaterThan(0);
    expect(result.oldRegime.totalTaxPayableInr).toBeGreaterThan(0);
  });
});
