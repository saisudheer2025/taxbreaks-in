export interface PlainGlossaryEntry {
  term: string;
  plainTitle: string;
  explanation: string;
  example?: string;
}

export const PLAIN_TAX_GLOSSARY: Record<string, PlainGlossaryEntry> = {
  "80C": {
    term: "Section 123 / 80C",
    plainTitle: "Tax-saving investments & payments (₹1.5L pool)",
    explanation:
      "Your annual PF/EPF, PPF, ELSS mutual funds, life insurance premium, and home loan principal repayment share one combined ₹1,50,000 deduction pool—only in the Old Regime.",
    example: "At the 30% slab, using all ₹1.5L saves up to ₹46,800 in tax.",
  },
  "80D": {
    term: "Section 126 / 80D",
    plainTitle: "Health insurance & checkup deduction",
    explanation:
      "Covers medical insurance premiums for you, spouse, children (up to ₹25,000) plus parents (₹25,000, or ₹50,000 if parents are 60+). Only in the Old Regime.",
    example: "Includes up to ₹5,000 spent on preventive health checkups within the same cap.",
  },
  "80CCD1B": {
    term: "Section 124(3) / 80CCD(1B)",
    plainTitle: "Extra ₹50,000 personal NPS deduction",
    explanation:
      "An extra Old-Regime-only deduction up to ₹50,000 for money you put into your Tier-I NPS account, over and above the ₹1.5L 80C limit.",
  },
  "80CCD2": {
    term: "Employer NPS (Sec 124 / 80CCD(2))",
    plainTitle: "Employer contribution to your NPS",
    explanation:
      "Works in BOTH New and Old Regimes. Under the New Regime, up to 14% of Basic + DA contributed directly by your employer through payroll is tax-free.",
  },
  HRA: {
    term: "HRA Exemption (Rule 279)",
    plainTitle: "Rent tax relief for salaried employees",
    explanation:
      "Available only in the Old Regime if you pay house rent and receive HRA in salary. From FY 2026–27 (Rules 2026), Bengaluru, Hyderabad, Pune & Ahmedabad join the 50% metro cap.",
  },
  STANDARD_DEDUCTION: {
    term: "Standard Deduction",
    plainTitle: "Automatic flat salary deduction",
    explanation:
      "Zero paperwork needed. Every salaried employee or pensioner automatically gets ₹75,000 knocked off taxable salary under New Regime (or ₹50,000 under Old Regime).",
  },
  REBATE_156: {
    term: "Section 156 / 87A Rebate",
    plainTitle: "Zero tax up to ₹12 Lakh (New Regime)",
    explanation:
      "Under the New Regime (FY 2026–27), residents earning up to ₹12,00,000 in normal income pay ₹0 tax (salaried folks get zero tax up to ₹12.75 Lakh after Standard Deduction). Does not erase equity capital gains tax.",
  },
  "44ADA": {
    term: "Section 58 / 44ADA",
    plainTitle: "50% tax-free rule for freelancers & consultants",
    explanation:
      "Eligible Indian professionals earning up to ₹75 Lakh (95%+ digital receipts) can treat just 50% of gross receipts as taxable profit without keeping detailed expense bills. Works in both regimes.",
  },
  TDS: {
    term: "TDS / Advance Tax",
    plainTitle: "Tax already paid on your behalf",
    explanation:
      "Tax deducted by your employer, bank, or clients during the year plus any self-paid Advance Tax. Check your Form 26AS or AIS on the ITD portal—if you paid more than owed, you get a refund.",
  },
  MARGINAL_RELIEF: {
    term: "Marginal Relief",
    plainTitle: "Prevents tiny raises from triggering huge tax jumps",
    explanation:
      "If your income slightly crosses ₹12 Lakh (or surcharge tiers like ₹50L / ₹1Cr), your extra tax will never exceed the extra income above that threshold.",
  },
};
