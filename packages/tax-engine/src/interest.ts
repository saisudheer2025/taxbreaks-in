/**
 * Advance Tax & Return Interest / Late-Fee Calculators (FY 2026-27)
 * Income-tax Act, 2025 Sections 423-428 (1961 Act Sections 234A, 234B, 234C, 234F)
 */

export interface TaxInterestInput {
  assessedTaxInr: number;
  tdsTcsInr: number;
  /** Cumulative advance tax paid on or before 15 Jun 2026 */
  paidByQ1Inr: number;
  /** Cumulative advance tax paid on or before 15 Sep 2026 */
  paidByQ2Inr: number;
  /** Cumulative advance tax paid on or before 15 Dec 2026 */
  paidByQ3Inr: number;
  /** Cumulative advance tax paid on or before 15 Mar 2027 */
  paidByQ4Inr: number;
  /** Cumulative advance tax paid on or before 31 Mar 2027 (defaults to paidByQ4Inr) */
  paidBy31MarInr?: number;
  /** Cumulative tax paid on or before original statutory ITR due date (reduces Sec 423 / 234A interest per CIT v. Prannoy Roy) */
  paidByDueDateInr?: number;
  totalIncomeInr: number;
  /** True if return filing is mandatory despite income <= basic exemption (e.g. foreign assets, high electricity/travel) */
  isMandatoryReturn?: boolean;
  isPresumptive44ADOr44ADA: boolean;
  isResidentSenior60PlusWithNoBusiness: boolean;
  /** Months from 1 Apr 2027 until self-assessment tax payment / filing (for 234B) */
  monthsFromAprilToPayment?: number;
  /** Whole or partial months filed after statutory ITR due date (for 234A) */
  monthsPastDueDate?: number;
}

export interface QuarterInterestDetail {
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  dueDate: string;
  requiredPct: number;
  requiredAmountInr: number;
  paidCumulativeInr: number;
  shortfallInr: number;
  months: number;
  safeHarborApplied: boolean;
  interestInr: number;
}

export interface TaxInterestResult {
  netTaxLiabilityInr: number;
  isAdvanceTaxExempt: boolean;
  exemptReason: string | null;
  interest234AInr: number;
  interest234BInr: number;
  interest234CInr: number;
  lateFee234FInr: number;
  totalInterestAndFeeInr: number;
  quarterBreakdown: QuarterInterestDetail[];
  notes: string[];
}

function floorToHundred(amount: number): number {
  if (amount <= 0) return 0;
  return Math.floor(amount / 100) * 100;
}

/**
 * Computes Section 423-428 (234A, 234B, 234C, 234F) interest and late-filing fees.
 */
export function computeTaxInterestAndFees(
  input: TaxInterestInput
): TaxInterestResult {
  const assessedTax = Math.max(0, Math.round(input.assessedTaxInr));
  const tdsTcs = Math.max(0, Math.round(input.tdsTcsInr));
  const netTaxLiabilityInr = Math.max(0, assessedTax - tdsTcs);

  const q1 = Math.max(0, Math.round(input.paidByQ1Inr));
  const q2 = Math.max(q1, Math.round(input.paidByQ2Inr));
  const q3 = Math.max(q2, Math.round(input.paidByQ3Inr));
  const q4 = Math.max(q3, Math.round(input.paidByQ4Inr));
  const by31Mar = Math.max(q4, Math.round(input.paidBy31MarInr ?? q4));
  const byDueDate = Math.max(by31Mar, Math.round(input.paidByDueDateInr ?? by31Mar));

  const monthsAprToPay = Math.max(0, Math.round(input.monthsFromAprilToPayment ?? 4));
  const monthsLate = Math.max(0, Math.round(input.monthsPastDueDate ?? 0));
  const totalIncome = Math.max(0, Math.round(input.totalIncomeInr));

  const notes: string[] = [];

  // Sec 423 (234A) & Sec 428 (234F) apply to late return filing regardless of advance tax exemption.
  // Pre-due-date self-assessment payments stop Sec 423 / 234A interest (CIT v. Prannoy Roy).
  const unpaidAtDueDate = Math.max(0, netTaxLiabilityInr - byDueDate);
  const interest234AInr =
    monthsLate > 0
      ? Math.round(floorToHundred(unpaidAtDueDate) * 0.01 * monthsLate)
      : 0;
  const lateFee234FInr =
    monthsLate > 0
      ? totalIncome <= 250_000 && !input.isMandatoryReturn
        ? 0
        : totalIncome <= 500_000
          ? 1_000
          : 5_000
      : 0;

  if (monthsLate > 0) {
    notes.push(
      `Late filing (${monthsLate} mo past due date) triggers Sec 428 / 234F fee of ₹${lateFee234FInr.toLocaleString("en-IN")}.`
    );
  }

  // Advance tax exemption checks (Sec 403(3) & Sec 404)
  if (input.isResidentSenior60PlusWithNoBusiness) {
    return {
      netTaxLiabilityInr,
      isAdvanceTaxExempt: true,
      exemptReason:
        "Resident seniors (60+) with zero business/professional income are exempt from advance tax u/s 403(3), so Sec 424 (234B) and Sec 425 (234C) interest do not apply.",
      interest234AInr,
      interest234BInr: 0,
      interest234CInr: 0,
      lateFee234FInr,
      totalInterestAndFeeInr: interest234AInr + lateFee234FInr,
      quarterBreakdown: [],
      notes,
    };
  }

  if (netTaxLiabilityInr < 10_000) {
    return {
      netTaxLiabilityInr,
      isAdvanceTaxExempt: true,
      exemptReason:
        "Net tax liability after TDS/TCS is under ₹10,000 (Sec 404), so Sec 424 (234B) and Sec 425 (234C) interest do not apply.",
      interest234AInr,
      interest234BInr: 0,
      interest234CInr: 0,
      lateFee234FInr,
      totalInterestAndFeeInr: interest234AInr + lateFee234FInr,
      quarterBreakdown: [],
      notes,
    };
  }

  // Sec 425 / 234C quarterly deferment interest
  const quarterBreakdown: QuarterInterestDetail[] = [];

  if (input.isPresumptive44ADOr44ADA) {
    const shortfall = Math.max(0, netTaxLiabilityInr - q4);
    const interest = Math.round(floorToHundred(shortfall) * 0.01 * 1);
    quarterBreakdown.push({
      quarter: "Q4",
      dueDate: "15 Mar 2027",
      requiredPct: 100,
      requiredAmountInr: netTaxLiabilityInr,
      paidCumulativeInr: q4,
      shortfallInr: shortfall,
      months: 1,
      safeHarborApplied: false,
      interestInr: interest,
    });
    notes.push(
      "Presumptive Sec 58 (44AD/44ADA) filers pay 100% in a single instalment by 15 Mar 2027 u/s 425(3)."
    );
  } else {
    const schedule: Array<{
      quarter: "Q1" | "Q2" | "Q3" | "Q4";
      dueDate: string;
      requiredPct: number;
      safeHarborPct: number | null;
      paid: number;
      months: number;
    }> = [
      { quarter: "Q1", dueDate: "15 Jun 2026", requiredPct: 15, safeHarborPct: 12, paid: q1, months: 3 },
      { quarter: "Q2", dueDate: "15 Sep 2026", requiredPct: 45, safeHarborPct: 36, paid: q2, months: 3 },
      { quarter: "Q3", dueDate: "15 Dec 2026", requiredPct: 75, safeHarborPct: null, paid: q3, months: 3 },
      { quarter: "Q4", dueDate: "15 Mar 2027", requiredPct: 100, safeHarborPct: null, paid: q4, months: 1 },
    ];

    for (const s of schedule) {
      const requiredAmountInr = Math.round((netTaxLiabilityInr * s.requiredPct) / 100);
      const safeHarborThreshold =
        s.safeHarborPct !== null
          ? Math.round((netTaxLiabilityInr * s.safeHarborPct) / 100)
          : null;
      const safeHarborApplied =
        safeHarborThreshold !== null &&
        s.paid >= safeHarborThreshold &&
        s.paid < requiredAmountInr;
      const shortfallInr = safeHarborApplied
        ? 0
        : Math.max(0, requiredAmountInr - s.paid);
      const interestInr = Math.round(
        floorToHundred(shortfallInr) * 0.01 * s.months
      );

      quarterBreakdown.push({
        quarter: s.quarter,
        dueDate: s.dueDate,
        requiredPct: s.requiredPct,
        requiredAmountInr,
        paidCumulativeInr: s.paid,
        shortfallInr,
        months: s.months,
        safeHarborApplied,
        interestInr,
      });
    }
  }

  const interest234CInr = quarterBreakdown.reduce(
    (sum, item) => sum + item.interestInr,
    0
  );

  // Sec 424 / 234B shortfall interest (< 90% of assessed net tax paid by 31 March)
  const ninetyPctThreshold = Math.round(netTaxLiabilityInr * 0.9);
  let interest234BInr = 0;
  if (by31Mar < ninetyPctThreshold && monthsAprToPay > 0) {
    const shortfall234B = Math.max(0, netTaxLiabilityInr - by31Mar);
    interest234BInr = Math.round(
      floorToHundred(shortfall234B) * 0.01 * monthsAprToPay
    );
    notes.push(
      `Paid by 31 Mar (₹${by31Mar.toLocaleString("en-IN")}) is below 90% (₹${ninetyPctThreshold.toLocaleString("en-IN")}), triggering Sec 424 / 234B interest for ${monthsAprToPay} month(s).`
    );
  }

  return {
    netTaxLiabilityInr,
    isAdvanceTaxExempt: false,
    exemptReason: null,
    interest234AInr,
    interest234BInr,
    interest234CInr,
    lateFee234FInr,
    totalInterestAndFeeInr:
      interest234AInr + interest234BInr + interest234CInr + lateFee234FInr,
    quarterBreakdown,
    notes,
  };
}
