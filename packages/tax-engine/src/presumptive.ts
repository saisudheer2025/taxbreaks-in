/**
 * Section 58 of Income-tax Act, 2025 (earlier Sections 44AD & 44ADA of 1961 Act)
 * Presumptive taxation for small businesses and specified professionals.
 * Eligible under BOTH Old and New tax regimes.
 */
export interface PresumptiveInput {
  digitalTurnover44ADInr: number;
  cashTurnover44ADInr: number;
  grossReceipts44ADAInr: number;
}

export interface PresumptiveOutput {
  sec44ADProfitInr: number;
  sec44ADAProfitInr: number;
  totalPresumptiveIncomeInr: number;
  presumptiveTaxSavingsNote: string;
  eligibilityWarnings: string[];
}

export function computePresumptiveIncome(
  input: PresumptiveInput
): PresumptiveOutput {
  const digitalTurnover = Math.max(0, input.digitalTurnover44ADInr);
  const cashTurnover = Math.max(0, input.cashTurnover44ADInr);
  const receipts44ADA = Math.max(0, input.grossReceipts44ADAInr);

  // 44AD: 6% on digital/banking receipts, 8% on cash receipts
  const sec44ADProfitInr = Math.round(
    digitalTurnover * 0.06 + cashTurnover * 0.08
  );
  // 44ADA: 50% deemed taxable profit for specified professionals
  const sec44ADAProfitInr = Math.round(receipts44ADA * 0.5);

  const turnover44AD = digitalTurnover + cashTurnover;
  const totalTurnover = turnover44AD + receipts44ADA;
  const totalPresumptiveIncomeInr = sec44ADProfitInr + sec44ADAProfitInr;

  const eligibilityWarnings: string[] = [];
  if (turnover44AD > 30_000_000) {
    eligibilityWarnings.push(
      "Sec 58 (44AD) ceiling is ₹3,00,00,000 even with <=5% cash receipts; regular books & Sec 63 tax audit apply."
    );
  } else if (turnover44AD > 20_000_000 && cashTurnover > turnover44AD * 0.05) {
    eligibilityWarnings.push(
      "Cash receipts exceed 5% of turnover, capping Sec 58 (44AD) eligibility at ₹2,00,00,000 rather than ₹3,00,00,000."
    );
  }
  if (receipts44ADA > 7_500_000) {
    eligibilityWarnings.push(
      "Sec 58 (44ADA) professional ceiling is ₹75,00,000 even with <=5% cash receipts; regular books & Sec 63 tax audit apply."
    );
  } else if (receipts44ADA > 5_000_000) {
    eligibilityWarnings.push(
      "Above ₹50,00,000, Sec 58 (44ADA) up to ₹75,00,000 is valid ONLY if cash receipts do not exceed 5% of total receipts."
    );
  }

  const excludedExpenses = Math.max(0, totalTurnover - totalPresumptiveIncomeInr);
  const presumptiveTaxSavingsNote =
    totalTurnover > 0
      ? `Deemed profit reduces gross receipts of ₹${totalTurnover.toLocaleString("en-IN")} by ₹${excludedExpenses.toLocaleString("en-IN")} without maintaining books.`
      : "No presumptive business or professional receipts entered.";

  return {
    sec44ADProfitInr,
    sec44ADAProfitInr,
    totalPresumptiveIncomeInr,
    presumptiveTaxSavingsNote,
    eligibilityWarnings,
  };
}
