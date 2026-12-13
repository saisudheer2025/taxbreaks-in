/**
 * Special-rate Equity Capital Gains (Post Finance Act 2024 / IT Act 2025):
 * - Section 196 (earlier 111A): STCG on listed equity/equity MF at 20%
 * - Section 198 (earlier 112A): LTCG on listed equity/equity MF at 12.5% above ₹1,25,000 exemption
 * Note: Section 156 (87A) rebate does not reduce 112A LTCG tax.
 */
export interface CapitalGainsInput {
  stcgEquity111AInr: number;
  ltcgEquity112AInr: number;
  unexhaustedBasicExemptionInr?: number;
}

export interface CapitalGainsOutput {
  stcgTaxableInr: number;
  stcgTaxInr: number;
  ltcgExemptInr: number;
  ltcgTaxableInr: number;
  ltcgTaxInr: number;
  basicExemptionUsedInr: number;
  totalCapitalGainsTaxInr: number;
}

export const LTCG_112A_ANNUAL_EXEMPTION_INR = 125_000;

export function computeEquityCapitalGains(
  input: CapitalGainsInput
): CapitalGainsOutput {
  const stcgRaw = Math.max(0, input.stcgEquity111AInr);
  const ltcgRaw = Math.max(0, input.ltcgEquity112AInr);
  let remainingBasic = Math.max(0, input.unexhaustedBasicExemptionInr ?? 0);

  // Sec 196(2) / 198(3): Resident individuals/HUFs offset unexhausted basic exemption against STCG (20%) first, then LTCG (12.5%)
  const usedOnStcg = Math.min(stcgRaw, remainingBasic);
  remainingBasic -= usedOnStcg;
  const stcgTaxableInr = Math.max(0, stcgRaw - usedOnStcg);
  const stcgTaxInr = Math.round(stcgTaxableInr * 0.2);

  const usedOnLtcg = Math.min(ltcgRaw, remainingBasic);
  const ltcgAfterBasic = Math.max(0, ltcgRaw - usedOnLtcg);
  const ltcgExemptInr = Math.min(ltcgAfterBasic, LTCG_112A_ANNUAL_EXEMPTION_INR);
  const ltcgTaxableInr = Math.max(
    0,
    ltcgAfterBasic - LTCG_112A_ANNUAL_EXEMPTION_INR
  );
  const ltcgTaxInr = Math.round(ltcgTaxableInr * 0.125);

  return {
    stcgTaxableInr,
    stcgTaxInr,
    ltcgExemptInr,
    ltcgTaxableInr,
    ltcgTaxInr,
    basicExemptionUsedInr: usedOnStcg + usedOnLtcg,
    totalCapitalGainsTaxInr: stcgTaxInr + ltcgTaxInr,
  };
}
