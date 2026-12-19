import { describe, expect, it } from "vitest";
import {
  DEFAULT_TAXPAYER_PROFILE,
  compareCorporateTax115baa,
  compareRegimes,
  compute80GWithLimit,
  computeAdvanceTaxSchedule,
  computeCapitalLossSetOff,
  computeEquityCapitalGains,
  computeGratuityExemption,
  computeHraExemption,
  computeMsme43bhCutoff,
  computePartnerRemuneration40b,
  computePresumptiveIncome,
  computeSec80GGDeduction,
  computeTaxInterestAndFees,
  detectCapConflicts,
  determineResidencyStatusSec6,
  findOldRegimeBreakeven,
  parseItdPrefillJson,
  parseTaxStatementInput,
  recommendItrAndForms,
  type CapGroup,
  type TaxBreak,
  type TaxpayerProfile,
} from "../src";

function makeProfile(
  overrides: Partial<TaxpayerProfile> = {}
): TaxpayerProfile {
  return {
    ...DEFAULT_TAXPAYER_PROFILE,
    ...overrides,
    oldRegimeDeductions: {
      ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
      ...(overrides.oldRegimeDeductions ?? {}),
    },
  };
}

describe("@tax-engine/core — FY 2026-27 Golden Tests", () => {
  it("makes ₹12,75,000 salaried income completely tax-free under New Regime", () => {
    const res = compareRegimes(
      makeProfile({
        grossSalaryInr: 1_275_000,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          sec80C_rawInr: 0,
          sec80D_selfInr: 0,
        },
      })
    );

    expect(res.newRegime.standardDeductionInr).toBe(75_000);
    expect(res.newRegime.normalTaxableIncomeInr).toBe(1_200_000);
    expect(res.newRegime.slabTaxInr).toBe(60_000);
    expect(res.newRegime.rebate156Inr).toBe(60_000);
    expect(res.newRegime.totalTaxPayableInr).toBe(0);
    expect(res.recommendedRegime).toBe("new");
  });

  it("matches ₹12,00,000 salary benchmark (Old ₹1,17,000 vs New ₹0)", () => {
    const res = compareRegimes(
      makeProfile({
        grossSalaryInr: 1_200_000,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          sec80C_rawInr: 150_000,
          sec80D_selfInr: 0,
        },
      })
    );

    expect(res.oldRegime.normalTaxableIncomeInr).toBe(1_000_000);
    expect(res.oldRegime.slabTaxInr).toBe(112_500);
    expect(res.oldRegime.cessInr).toBe(4_500);
    expect(res.oldRegime.totalTaxPayableInr).toBe(117_000);

    expect(res.newRegime.normalTaxableIncomeInr).toBe(1_125_000);
    expect(res.newRegime.totalTaxPayableInr).toBe(0);
    expect(res.annualSavingsInr).toBe(117_000);
  });

  it("applies Section 156 marginal relief cleanly just above ₹12,00,000 taxable income", () => {
    // ₹12,85,000 gross salary -> ₹12,10,000 taxable in New Regime
    // Slab tax = 61,500, excess over 12L = 10,000 -> marginal relief = 51,500 -> tax = 10,000 + 4% cess = 10,400
    const res = compareRegimes(makeProfile({ grossSalaryInr: 1_285_000 }));
    expect(res.newRegime.normalTaxableIncomeInr).toBe(1_210_000);
    expect(res.newRegime.slabTaxInr).toBe(61_500);
    expect(res.newRegime.marginalReliefInr).toBe(51_500);
    expect(res.newRegime.cessInr).toBe(400);
    expect(res.newRegime.totalTaxPayableInr).toBe(10_400);
  });

  it("applies Old Regime senior and super-senior basic exemption slabs accurately", () => {
    const senior = compareRegimes(
      makeProfile({
        ageTier: "senior_60_to_80",
        grossSalaryInr: 0,
        otherIncomeInr: 500_000,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          sec80C_rawInr: 0,
          sec80D_selfInr: 0,
        },
      })
    );
    expect(senior.oldRegime.slabTaxInr).toBe(10_000);
    expect(senior.oldRegime.rebate156Inr).toBe(10_000);
    expect(senior.oldRegime.totalTaxPayableInr).toBe(0);

    const superSenior = compareRegimes(
      makeProfile({
        ageTier: "super_senior_80_plus",
        grossSalaryInr: 0,
        otherIncomeInr: 800_000,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          sec80C_rawInr: 0,
          sec80D_selfInr: 0,
        },
      })
    );
    expect(superSenior.oldRegime.slabTaxInr).toBe(60_000);
    expect(superSenior.oldRegime.totalTaxPayableInr).toBe(62_400);
  });

  it("computes HRA exemption correctly for metro and non-metro cities", () => {
    const metro = computeHraExemption({
      hraReceivedInr: 400_000,
      basicPlusDaInr: 800_000,
      annualRentPaidInr: 360_000,
      isMetroCity: true,
    });
    // min(400k, 360k - 80k = 280k, 50% of 800k = 400k) = 280k
    expect(metro).toBe(280_000);

    const nonMetro = computeHraExemption({
      hraReceivedInr: 400_000,
      basicPlusDaInr: 800_000,
      annualRentPaidInr: 500_000,
      isMetroCity: false,
    });
    // min(400k, 500k - 80k = 420k, 40% of 800k = 320k) = 320k
    expect(nonMetro).toBe(320_000);

    const lowRent = computeHraExemption({
      hraReceivedInr: 200_000,
      basicPlusDaInr: 1_000_000,
      annualRentPaidInr: 90_000,
      isMetroCity: true,
    });
    expect(lowRent).toBe(0);
  });

  it("computes presumptive 44AD (6%/8%) and 44ADA (50%) profit in both regimes", () => {
    const presumptive = computePresumptiveIncome({
      digitalTurnover44ADInr: 5_000_000, // 3,00,000
      cashTurnover44ADInr: 1_000_000,    // 80,000
      grossReceipts44ADAInr: 2_400_000,  // 12,00,000
    });
    expect(presumptive.sec44ADProfitInr).toBe(380_000);
    expect(presumptive.sec44ADAProfitInr).toBe(1_200_000);
    expect(presumptive.totalPresumptiveIncomeInr).toBe(1_580_000);

    const freelancer = compareRegimes(
      makeProfile({
        grossSalaryInr: 0,
        presumptive44ADAGrossReceiptsInr: 2_400_000,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          sec80C_rawInr: 0,
          sec80D_selfInr: 0,
        },
      })
    );
    expect(freelancer.newRegime.normalTaxableIncomeInr).toBe(1_200_000);
    expect(freelancer.newRegime.totalTaxPayableInr).toBe(0);
  });

  it("computes equity STCG (20%) and LTCG (12.5% above ₹1.25L) separately from Sec 156 rebate", () => {
    const cg = computeEquityCapitalGains({
      stcgEquity111AInr: 100_000,
      ltcgEquity112AInr: 325_000,
    });
    expect(cg.stcgTaxInr).toBe(20_000);
    expect(cg.ltcgExemptInr).toBe(125_000);
    expect(cg.ltcgTaxableInr).toBe(200_000);
    expect(cg.ltcgTaxInr).toBe(25_000);

    const combined = compareRegimes(
      makeProfile({
        grossSalaryInr: 800_000,
        stcgEquity111AInr: 100_000,
        ltcgEquity112AInr: 325_000,
      })
    );
    // Normal salary slab tax gets rebated to 0 in New Regime, CG tax = 45,000 + 4% cess = 46,800
    expect(combined.newRegime.specialCapitalGainsTaxInr).toBe(45_000);
    expect(combined.newRegime.cessInr).toBe(1_800);
    expect(combined.newRegime.totalTaxPayableInr).toBe(46_800);
  });

  it("allows employer NPS 80CCD(2) up to 14% in New Regime and 10% in Old Regime", () => {
    const res = compareRegimes(
      makeProfile({
        grossSalaryInr: 2_500_000,
        basicPlusDaInr: 1_000_000,
        employerNps80CCD2Inr: 140_000,
      })
    );
    expect(res.newRegime.employerNpsAllowedInr).toBe(140_000);
    expect(res.oldRegime.employerNpsAllowedInr).toBe(100_000);
  });

  it("clamps oversized Old Regime deductions and flags capClampsApplied", () => {
    const res = compareRegimes(
      makeProfile({
        grossSalaryInr: 2_000_000,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          sec80C_rawInr: 450_000,
          sec80D_selfInr: 60_000,
        },
      })
    );
    expect(res.capClampsApplied.length).toBe(2);
    expect(res.oldRegime.chapterDeductionsInr).toBe(175_000); // 150k + 25k
  });

  it("detects overlapping shared caps across bookmarked breaks", () => {
    const capGroups: CapGroup[] = [
      {
        id: "IN_80C_150K",
        label: "Section 123 / 80C Shared Basket",
        shared_limit_inr: 150_000,
        act_2025_ref: "Section 123",
        act_1961_ref: "Section 80C",
        regime_scope: "old",
        explanation: "All qualifying instruments share a single ₹1,50,000 cap.",
      },
    ];

    const savedBreaks = [
      {
        id: "ppf",
        slug: "public-provident-fund",
        title: "Public Provident Fund (PPF)",
        regime: "old",
        cap_group_id: "IN_80C_150K",
        max_claim_amount_inr: 150_000,
      },
      {
        id: "elss",
        slug: "elss-tax-saver-funds",
        title: "ELSS Mutual Funds",
        regime: "old",
        cap_group_id: "IN_80C_150K",
        max_claim_amount_inr: 150_000,
      },
      {
        id: "tuition",
        slug: "children-tuition-fees",
        title: "Children's Tuition Fees",
        regime: "old",
        cap_group_id: "IN_80C_150K",
        max_claim_amount_inr: 150_000,
      },
    ] as TaxBreak[];

    const conflicts = detectCapConflicts(savedBreaks, capGroups);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].isOverlapping).toBe(true);
    expect(conflicts[0].naiveSumClaimInr).toBe(450_000);
    expect(conflicts[0].effectiveCapInr).toBe(150_000);
    expect(conflicts[0].overstatedByInr).toBe(300_000);
  });

  it("computes Old vs New Regime break-even deductions accurately", () => {
    // At ₹12,00,000 salary, New Regime tax is ₹0; Old Regime needs taxable income <= ₹5,00,000
    // Old std ded is ₹50,000, so required optional deductions = ₹12,00,000 - ₹50,000 - ₹5,00,000 = ₹6,50,000
    const be12L = findOldRegimeBreakeven(
      makeProfile({ grossSalaryInr: 1_200_000 })
    );
    expect(be12L.newRegimeTaxInr).toBe(0);
    expect(be12L.requiredOldDeductionsInr).toBe(650_000);

    // At ₹15,00,000 salary with NO hidden default deductions:
    // New = ₹97,500; Old = ₹2,57,400; exact unrounded break-even = ₹5,43,750
    const cmp15L = compareRegimes({
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: 1_500_000,
    });
    expect(cmp15L.newRegime.totalTaxPayableInr).toBe(97_500);
    expect(cmp15L.oldRegime.totalTaxPayableInr).toBe(257_400);
    expect(DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions.sec80C_rawInr).toBe(0);
    expect(DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions.sec80D_selfInr).toBe(0);

    const be15L = findOldRegimeBreakeven(
      makeProfile({ grossSalaryInr: 1_500_000 })
    );
    expect(be15L.requiredOldDeductionsInr).not.toBeNull();
    // Exact unrounded equality is ₹5,43,750; integer-rounded slab tax hits ₹97,500 at ₹5,43,748 (vs ₹5,43,728 before Sec 516 fix)
    expect(be15L.requiredOldDeductionsInr!).toBeGreaterThanOrEqual(543_748);
    expect(be15L.requiredOldDeductionsInr!).toBeLessThanOrEqual(543_750);
    expect(be15L.note).toMatch(/^You need at least/);

    // At ₹12.75L (taxable ₹12L): New = ₹0; at ₹13L (taxable ₹12.25L): marginal relief ₹26,000
    expect(
      compareRegimes(makeProfile({ grossSalaryInr: 1_275_000 })).newRegime
        .totalTaxPayableInr
    ).toBe(0);
    expect(
      compareRegimes(makeProfile({ grossSalaryInr: 1_300_000 })).newRegime
        .totalTaxPayableInr
    ).toBe(26_000);

    // At ₹24,00,000 salary (taxable ₹23.25L): New = ₹2,81,250 + 4% cess = ₹2,92,500
    expect(
      compareRegimes(makeProfile({ grossSalaryInr: 2_400_000 })).newRegime
        .totalTaxPayableInr
    ).toBe(292_500);

    // At ₹24,00,000 salary, Old needs meaningful deductions; verify breakeven point actually ties/beats New
    const be24L = findOldRegimeBreakeven(
      makeProfile({ grossSalaryInr: 2_400_000 })
    );
    expect(be24L.requiredOldDeductionsInr).toBeGreaterThan(500_000);
    expect(be24L.requiredOldDeductionsInr).toBeLessThan(900_000);
  });

  it("computes Gratuity (₹20L cap) and 80G 10%-AGTI sub-calculators accurately", () => {
    const grat = computeGratuityExemption({
      gratuityReceivedInr: 2_500_000,
      lastMonthlyBasicPlusDaInr: 180_000,
      completedYearsOfService: 22,
      isGovtEmployee: false,
    });
    expect(grat.exemptInr).toBe(2_000_000);
    expect(grat.taxableInr).toBe(500_000);

    const g80 = compute80GWithLimit({
      adjustedGrossTotalIncomeInr: 1_500_000,
      qualifyingDonationInr: 200_000,
      deductionPct: 50,
    });
    expect(g80.eligibleCeilingInr).toBe(150_000);
    expect(g80.deductibleInr).toBe(75_000);
  });

  it("computes LLP/Firm 40(b) partner remuneration, MSME 43B(h) cutoff, and 115BAA corporate tax", () => {
    // 40(b) at ₹20L book profit: 90% of ₹6L (₹5.4L) + 60% of ₹14L (₹8.4L) = ₹13.8L
    const remun = computePartnerRemuneration40b(2_000_000);
    expect(remun.totalMaxRemunerationInr).toBe(1_380_000);
    // 40(b) in loss -> ₹3,00,000 minimum allowance
    expect(computePartnerRemuneration40b(-100_000).totalMaxRemunerationInr).toBe(300_000);

    // 43B(h): 1 Feb 2027 + 45 days = 18 Mar 2027 (before 31 Mar 2027 -> disallowance risk if unpaid)
    const msmeRisk = computeMsme43bhCutoff({
      invoiceDateIso: "2027-02-01",
      hasWrittenAgreement: true,
      agreedDays: 45,
    });
    expect(msmeRisk.dueDateIso).toBe("2027-03-18");
    expect(msmeRisk.dueBeforeFyClose).toBe(true);

    // 43B(h): 10 Mar 2027 + 45 days = 24 Apr 2027 (after 31 Mar 2027 -> protected if paid by 24 Apr)
    const msmeSafe = computeMsme43bhCutoff({
      invoiceDateIso: "2027-03-10",
      hasWrittenAgreement: true,
      agreedDays: 45,
    });
    expect(msmeSafe.dueDateIso).toBe("2027-04-24");
    expect(msmeSafe.dueBeforeFyClose).toBe(false);

    // 115BAA at ₹2 Cr profit with turnover <= 400 Cr:
    // 115BAA = 25.168% = ₹50,33,600; Normal 25% + 7% surcharge + 4% cess = 27.82% = ₹55,64,000
    const corp = compareCorporateTax115baa({
      taxableProfitInr: 20_000_000,
      turnoverBelow400Cr: true,
    });
    expect(corp.tax115baaInr).toBe(5_033_600);
    expect(corp.normalTaxInr).toBe(5_564_000);
    expect(corp.recommended).toBe("115baa");
    expect(corp.savingsInr).toBe(530_400);
  });

  it("enforces surcharge marginal relief at ₹50.1L and caps normal surcharge at 15% when CG pushes total over ₹2Cr", () => {
    // At ₹50,75,000 gross salary -> ₹50,00,000 normal taxable (0% surcharge)
    const at50L = compareRegimes(
      makeProfile({
        grossSalaryInr: 5_075_000,
        oldRegimeDeductions: { ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions, sec80C_rawInr: 0, sec80D_selfInr: 0 },
      })
    );
    expect(at50L.newRegime.normalTaxableIncomeInr).toBe(5_000_000);
    expect(at50L.newRegime.surchargeInr).toBe(0);

    // At ₹50,85,000 gross salary -> ₹50,10,000 taxable (₹10,000 over ₹50L)
    // Marginal relief ensures tax+surcharge does not exceed taxAt50L + ₹10,000
    const justAbove50L = compareRegimes(
      makeProfile({
        grossSalaryInr: 5_085_000,
        oldRegimeDeductions: { ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions, sec80C_rawInr: 0, sec80D_selfInr: 0 },
      })
    );
    const excessOver50L =
      justAbove50L.newRegime.slabTaxInr +
      justAbove50L.newRegime.surchargeInr -
      at50L.newRegime.slabTaxInr;
    expect(excessOver50L).toBeLessThanOrEqual(10_000);

    // ₹1.5 Cr normal taxable + ₹1.0 Cr Equity LTCG = ₹2.5 Cr total -> normal <= ₹2 Cr, so normal surcharge is 15%, NOT 25%
    const cgMixed = compareRegimes(
      makeProfile({
        grossSalaryInr: 15_075_000,
        ltcgEquity112AInr: 10_125_000,
        oldRegimeDeductions: { ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions, sec80C_rawInr: 0, sec80D_selfInr: 0 },
      })
    );
    expect(cgMixed.newRegime.normalTaxableIncomeInr).toBe(15_000_000);
    const expected15PctSurcharge = Math.round(
      cgMixed.newRegime.slabTaxInr * 0.15 + cgMixed.newRegime.specialCapitalGainsTaxInr * 0.15
    );
    expect(cgMixed.newRegime.surchargeInr).toBe(expected15PctSurcharge);
  });

  it("tests Sec 156 (87A) total-income gate and unexhausted basic exemption CG offset (Sec 196/198)", () => {
    // Low salary (₹2L) -> New Regime std ded ₹75k -> normal taxable ₹1.25L -> ₹2.75L unused basic exemption offsets STCG 111A
    const lowSal = compareRegimes(
      makeProfile({
        grossSalaryInr: 200_000,
        stcgEquity111AInr: 300_000,
        oldRegimeDeductions: { ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions, sec80C_rawInr: 0, sec80D_selfInr: 0 },
      })
    );
    expect(lowSal.newRegime.capitalGainsTaxableInr).toBe(25_000);
    expect(lowSal.newRegime.specialCapitalGainsTaxInr).toBe(5_000);

    // Normal taxable ₹11L (slab tax ₹50k) + ₹3L LTCG (Total = ₹14L > ₹12L) -> No 87A/156 rebate
    const mixedOver12L = compareRegimes(
      makeProfile({
        grossSalaryInr: 1_175_000,
        ltcgEquity112AInr: 300_000,
      })
    );
    expect(mixedOver12L.newRegime.rebate156Inr).toBe(0);
    expect(mixedOver12L.newRegime.marginalReliefInr).toBe(0);
  });

  it("computes Sec 80GG, Sec 6 ROR/RNOR/NRI status, Advance Tax instalments, and ITR recommendations", () => {
    // Sec 134 / 80GG: Income ₹8,00,000, Rent ₹2,40,000 -> min(2.4L-80k=1.6L, 25%=2L, ₹60k) = ₹60,000
    expect(
      computeSec80GGDeduction({
        totalIncomeBefore80GGInr: 800_000,
        annualRentPaidInr: 240_000,
        receivesHra: false,
        ownsHomeAtWorkLocationOrSelfOccupied: false,
      }).deductibleInr
    ).toBe(60_000);
    expect(
      computeSec80GGDeduction({
        totalIncomeBefore80GGInr: 800_000,
        annualRentPaidInr: 240_000,
        receivesHra: true,
        ownsHomeAtWorkLocationOrSelfOccupied: false,
      }).deductibleInr
    ).toBe(0);

    // Sec 6: 130 days in India + visiting citizen + >15L Indian income + 400 days prior 4y -> RNOR
    const rnor = determineResidencyStatusSec6({
      daysInIndiaCurrentYear: 130,
      daysInIndiaPrior4Years: 400,
      daysInIndiaPrior7Years: 900,
      nonResidentIn9Of10PriorYears: false,
      isIndianCitizen: true,
      leavingForAbroadEmploymentOrShipCrew: false,
      visitingCitizenOrPio: true,
      indianSourceIncomeExceeds15L: true,
      notTaxResidentInAnyOtherCountry: false,
    });
    expect(rnor.status).toBe("RNOR");

    // Advance Tax: ₹1,00,000 net tax for non-presumptive -> 15k, 30k, 30k, 25k
    const adv = computeAdvanceTaxSchedule({
      estimatedAnnualTaxInr: 120_000,
      expectedTdsTcsInr: 20_000,
      isPresumptive44ADOr44ADA: false,
      isResidentSenior60PlusWithNoBusiness: false,
    });
    expect(adv.instalments.map((i) => i.incrementalAmountInr)).toEqual([
      15_000, 30_000, 30_000, 25_000,
    ]);
    expect(
      computeAdvanceTaxSchedule({
        estimatedAnnualTaxInr: 250_000,
        expectedTdsTcsInr: 0,
        isPresumptive44ADOr44ADA: false,
        isResidentSenior60PlusWithNoBusiness: true,
      }).isExempt
    ).toBe(true);

    // ITR recommender: 44ADA resident under 50L -> ITR-4 (due 31 Aug 2027)
    const itr4 = recommendItrAndForms({
      entityKind: "individual",
      isResident: true,
      totalIncomeOver50L: false,
      hasCapitalGainsOrMultipleHomes: false,
      hasForeignAssetsOrIncome: false,
      hasPresumptive44ADOr44ADA: true,
      hasRegularBusinessOrFno: false,
      requiresTaxAuditOrTransferPricing: "none",
      optingForOldRegime: false,
    });
    expect(itr4.recommendedForm).toContain("ITR-4");
    expect(itr4.dueDateIso).toBe("2027-08-31");
  });

  it("computes Sec 423-428 (234A/B/C/F) advance tax interest, safe-harbor tolerance, and late fees", () => {
    // 1. Safe-harbor tolerance: net tax ₹1,00,000; Q1 = 12% (₹12k), Q2 = 36% (₹36k), Q3 = 75% (₹75k), Q4 = 100% (₹100k) -> ₹0 234C & ₹0 234B
    const safeHarbor = computeTaxInterestAndFees({
      assessedTaxInr: 120_000,
      tdsTcsInr: 20_000,
      paidByQ1Inr: 12_000,
      paidByQ2Inr: 36_000,
      paidByQ3Inr: 75_000,
      paidByQ4Inr: 100_000,
      totalIncomeInr: 1_500_000,
      isPresumptive44ADOr44ADA: false,
      isResidentSenior60PlusWithNoBusiness: false,
    });
    expect(safeHarbor.interest234CInr).toBe(0);
    expect(safeHarbor.interest234BInr).toBe(0);
    expect(safeHarbor.quarterBreakdown[0].safeHarborApplied).toBe(true);
    expect(safeHarbor.quarterBreakdown[1].safeHarborApplied).toBe(true);

    // 2. Missed Q1-Q4 completely (₹1,00,000 net tax, 4 months Apr-Jul)
    // 234C: Q1 (15k * 3%) = 450 + Q2 (45k * 3%) = 1350 + Q3 (75k * 3%) = 2250 + Q4 (100k * 1%) = 1000 => ₹5,050
    // 234B: 100k * 1% * 4 = ₹4,000
    const missedAll = computeTaxInterestAndFees({
      assessedTaxInr: 100_000,
      tdsTcsInr: 0,
      paidByQ1Inr: 0,
      paidByQ2Inr: 0,
      paidByQ3Inr: 0,
      paidByQ4Inr: 0,
      totalIncomeInr: 1_400_000,
      isPresumptive44ADOr44ADA: false,
      isResidentSenior60PlusWithNoBusiness: false,
      monthsFromAprilToPayment: 4,
      monthsPastDueDate: 2,
    });
    expect(missedAll.interest234CInr).toBe(5_050);
    expect(missedAll.interest234BInr).toBe(4_000);
    expect(missedAll.interest234AInr).toBe(2_000);
    expect(missedAll.lateFee234FInr).toBe(5_000);

    // 3. Senior citizen non-business exempt from 234B/234C; income <= ₹5L gets ₹1,000 late fee
    const seniorLate = computeTaxInterestAndFees({
      assessedTaxInr: 50_000,
      tdsTcsInr: 0,
      paidByQ1Inr: 0,
      paidByQ2Inr: 0,
      paidByQ3Inr: 0,
      paidByQ4Inr: 0,
      totalIncomeInr: 480_000,
      isPresumptive44ADOr44ADA: false,
      isResidentSenior60PlusWithNoBusiness: true,
      monthsPastDueDate: 1,
    });
    expect(seniorLate.isAdvanceTaxExempt).toBe(true);
    expect(seniorLate.interest234BInr).toBe(0);
    expect(seniorLate.interest234CInr).toBe(0);
    expect(seniorLate.lateFee234FInr).toBe(1_000);

    // 4. CIT v. Prannoy Roy rule: tax paid before due date eliminates 234A even if return is filed 2 months late; <=2.5L non-mandatory has 0 late fee
    const paidBeforeDue = computeTaxInterestAndFees({
      assessedTaxInr: 80_000,
      tdsTcsInr: 20_000,
      paidByQ1Inr: 9_000,
      paidByQ2Inr: 27_000,
      paidByQ3Inr: 45_000,
      paidByQ4Inr: 60_000,
      paidBy31MarInr: 60_000,
      paidByDueDateInr: 60_000,
      totalIncomeInr: 900_000,
      isPresumptive44ADOr44ADA: false,
      isResidentSenior60PlusWithNoBusiness: false,
      monthsPastDueDate: 2,
    });
    expect(paidBeforeDue.interest234AInr).toBe(0);
    expect(paidBeforeDue.lateFee234FInr).toBe(5_000);
  });

  it("enforces ₹2Cr normal+CG surcharge marginal relief, ₹50L gross-CG surcharge cliff, Basic+DA=0 NPS cap, and Old STCG 87A", () => {
    // 1. Normal = ₹2,00,01,000 + STCG = ₹1,00,00,000 -> 25% cliff applies ONLY to normal income with marginal relief
    // Compare against normal = ₹2 Cr + STCG = ₹1 Cr (total surcharge before cliff = 15% of both)
    const at2CrCliff = compareRegimes(
      makeProfile({
        grossSalaryInr: 20_075_000,
        stcgEquity111AInr: 10_000_000,
      })
    );
    const justOver2Cr = compareRegimes(
      makeProfile({
        grossSalaryInr: 20_076_000,
        stcgEquity111AInr: 10_000_000,
      })
    );
    const normalAndCgBeforeCessAt2Cr =
      at2CrCliff.newRegime.slabTaxInr +
      at2CrCliff.newRegime.specialCapitalGainsTaxInr +
      at2CrCliff.newRegime.surchargeInr;
    const normalAndCgBeforeCessOver2Cr =
      justOver2Cr.newRegime.slabTaxInr +
      justOver2Cr.newRegime.specialCapitalGainsTaxInr +
      justOver2Cr.newRegime.surchargeInr;
    // Exact marginal relief caps jump at ₹1,000 above ₹2Cr normal income
    expect(normalAndCgBeforeCessOver2Cr - normalAndCgBeforeCessAt2Cr).toBe(1_000);

    // 2. ₹53L equity LTCG with ₹0 normal salary: Statutory Total Income ₹53L > ₹50L MUST trigger 10% surcharge
    const ltcg53L = compareRegimes(
      makeProfile({
        grossSalaryInr: 0,
        ltcgEquity112AInr: 5_300_000,
      })
    );
    expect(ltcg53L.newRegime.surchargeInr).toBe(Math.round(ltcg53L.newRegime.specialCapitalGainsTaxInr * 0.1));

    // 3. Employer NPS with Basic+DA left at 0 cannot grant an uncapped deduction above 14% of gross salary
    const npsOmittedBasic = compareRegimes(
      makeProfile({
        grossSalaryInr: 1_000_000,
        basicPlusDaInr: 0,
        employerNps80CCD2Inr: 500_000,
      })
    );
    expect(npsOmittedBasic.newRegime.employerNpsAllowedInr).toBe(140_000);
    expect(npsOmittedBasic.oldRegime.employerNpsAllowedInr).toBe(100_000);

    // 4. Old Regime Sec 156 rebate (<= ₹5L) applies to Sec 196 STCG tax too
    const oldStcgRebate = compareRegimes(
      makeProfile({
        grossSalaryInr: 250_000,
        stcgEquity111AInr: 200_000,
        oldRegimeDeductions: { ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions, sec80C_rawInr: 0, sec80D_selfInr: 0 },
      })
    );
    expect(oldStcgRebate.oldRegime.rebate156Inr).toBe(12_500);
    expect(oldStcgRebate.oldRegime.specialCapitalGainsTaxInr).toBe(17_500);
  });

  it("computes Net Tax Payable / Refundable after TDS & Advance Tax, parses ITD Prefill JSON without PII, and enforces capital loss set-off ordering", () => {
    // 1. Net balance payable (+ when TDS < tax, - when TDS > tax)
    const netPay = compareRegimes(
      makeProfile({
        grossSalaryInr: 1_500_000,
        tdsAndAdvanceTaxPaidInr: 120_000,
      })
    );
    expect(netPay.newRegime.totalTaxPayableInr).toBe(97_500);
    expect(netPay.newRegime.tdsAndAdvanceTaxPaidInr).toBe(120_000);
    expect(netPay.newRegime.netBalancePayableInr).toBe(-22_500); // Refund due

    // 2. Browser-local ITD Prefill JSON parser strips PAN/Aadhaar/Bank keys cleanly
    const parsed = parseItdPrefillJson(
      JSON.stringify({
        PAN: "ABCDE1234F",
        Aadhaar: "123456789012",
        ITR: {
          ITR1: {
            ITR1_IncomeDeductions: {
              GrossSalary: 1_800_000,
              IncomeOthSrc: 40_000,
              UsrDeductUndChapVIA: { Section80C: 150_000 },
            },
            TaxPaid: { TDS: 135_000, AdvanceTax: 15_000 },
          },
        },
      })
    );
    expect(parsed.strippedPiiCount).toBe(2);
    expect(parsed.profilePatch.grossSalaryInr).toBe(1_800_000);
    expect(parsed.profilePatch.otherIncomeInr).toBe(40_000);
    expect(parsed.profilePatch.tdsAndAdvanceTaxPaidInr).toBe(150_000);
    expect(parsed.profilePatch.oldRegimeDeductions?.sec80C_rawInr).toBe(150_000);

    // 3. Capital loss ordering: LTCL cannot offset STCG; STCL offsets remaining LTCG
    const losses = computeCapitalLossSetOff({
      stcgInr: 100_000,
      ltcgInr: 200_000,
      stclCurrentAndBroughtForwardInr: 150_000,
      ltclCurrentAndBroughtForwardInr: 180_000,
      filedOnOrBeforeDueDate263: true,
    });
    expect(losses.netTaxableStcgInr).toBe(0);
    expect(losses.netTaxableLtcgInr).toBe(0);
    expect(losses.carryForwardStclInr).toBe(30_000); // Optimal order: 180k LTCL exhausts first on 200k LTCG; remaining 20k absorbed by STCL, leaving flexible 30k STCL
    expect(losses.carryForwardLtclInr).toBe(0);
    expect(losses.forfeitedLossInr).toBe(0);

    const belated = computeCapitalLossSetOff({
      stcgInr: 50_000,
      ltcgInr: 100_000,
      stclCurrentAndBroughtForwardInr: 0,
      ltclCurrentAndBroughtForwardInr: 250_000,
      filedOnOrBeforeDueDate263: false,
    });
    expect(belated.netTaxableStcgInr).toBe(50_000); // LTCL never touches STCG
    expect(belated.netTaxableLtcgInr).toBe(0);
    expect(belated.carryForwardLtclInr).toBe(0);
    expect(belated.forfeitedLossInr).toBe(150_000);

    // 4. Broker CSV & Form 16 text importer strips PAN/Aadhaar cleanly
    const csvRes = parseTaxStatementInput(
      "Symbol,Short Term Gain,Long Term Gain,Dividend\nINFY,120000,250000,15000"
    );
    expect(csvRes.profilePatch.stcgEquity111AInr).toBe(120_000);
    expect(csvRes.profilePatch.ltcgEquity112AInr).toBe(250_000);
    expect(csvRes.profilePatch.otherIncomeInr).toBe(15_000);

    const form16Res = parseTaxStatementInput(
      "PAN: ABCDE1234F\nGross Salary: Rs. 21,50,000\nHouse Rent Allowance u/s 10(13A): 3,00,000\nTotal Tax Deducted: 2,40,000"
    );
    expect(form16Res.strippedPiiCount).toBe(1);
    expect(form16Res.profilePatch.grossSalaryInr).toBe(2_150_000);
    expect(form16Res.profilePatch.hraReceivedInr).toBe(300_000);
    expect(form16Res.profilePatch.tdsAndAdvanceTaxPaidInr).toBe(240_000);
  });
});
