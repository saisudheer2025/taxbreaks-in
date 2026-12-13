import type { TaxpayerProfile } from "./types";

export interface PrefillParseResult {
  profilePatch: Partial<TaxpayerProfile>;
  importedFields: string[];
  strippedPiiCount: number;
}

const PII_KEY_PATTERN =
  /^(pan|pan_?no|aadhaar|aadhar|aadhaar_?no|bank_?account|account_?no|ifsc|mobile|phone|email|dob|date_?of_?birth|first_?name|last_?name|sur_?name|address|assessee_?name|father_?name)$/i;

function num(v: unknown): number {
  if (typeof v === "number" && Number.isFinite(v)) return Math.max(0, Math.round(v));
  if (typeof v === "string") {
    const cleaned = Number(v.replace(/[₹,\s]/g, ""));
    if (Number.isFinite(cleaned)) return Math.max(0, Math.round(cleaned));
  }
  return 0;
}

function walkAndStripPii(
  node: unknown,
  seenCounter: { count: number }
): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkAndStripPii(item, seenCounter);
    return;
  }
  const rec = node as Record<string, unknown>;
  for (const key of Object.keys(rec)) {
    if (PII_KEY_PATTERN.test(key.trim())) {
      if (rec[key] !== undefined && rec[key] !== null && rec[key] !== "") {
        seenCounter.count++;
      }
      delete rec[key];
    } else {
      walkAndStripPii(rec[key], seenCounter);
    }
  }
}

function sumArrayField(arr: unknown, fieldNames: string[]): number {
  if (!Array.isArray(arr)) return 0;
  let total = 0;
  for (const item of arr) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    for (const fn of fieldNames) {
      if (rec[fn] !== undefined) {
        total += num(rec[fn]);
        break;
      }
    }
  }
  return total;
}

/**
 * 100% browser-local parser for Income Tax e-Filing portal pre-fill JSON / Form 16 JSON
 * or flat summary JSON. Strips PAN, Aadhaar, bank account, and contact keys in-memory.
 */
export function parseItdPrefillJson(rawJson: string): PrefillParseResult {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Expected a JSON object from ITD Prefill or Form 16 summary.");
  }

  const piiCounter = { count: 0 };
  const clone = JSON.parse(JSON.stringify(parsed)) as Record<string, unknown>;
  walkAndStripPii(clone, piiCounter);

  const importedFields: string[] = [];
  const profilePatch: Partial<TaxpayerProfile> = {};

  // Locate common ITD ITR-1 / ITR-4 / Prefill containers if present
  const root =
    (clone.ITR as Record<string, unknown> | undefined)?.ITR1 ??
    (clone.ITR as Record<string, unknown> | undefined)?.ITR2 ??
    (clone.ITR as Record<string, unknown> | undefined)?.ITR4 ??
    clone;
  const r = root as Record<string, unknown>;
  const incDed = (r.ITR1_IncomeDeductions ?? r.IncomeDeductions ?? r) as Record<
    string,
    unknown
  >;
  const usrDed = (incDed.UsrDeductUndChapVIA ??
    incDed.DeductUndChapVIA ??
    incDed) as Record<string, unknown>;

  // 1. Gross Salary + Basic + HRA
  const grossSalary =
    num(clone.grossSalaryInr) ||
    num(clone.grossSalary) ||
    num(incDed.GrossSalary) ||
    sumArrayField(incDed.Salaries, ["GrossSalary", "Salary"]);
  if (grossSalary > 0) {
    profilePatch.grossSalaryInr = grossSalary;
    importedFields.push("Gross Salary");
  }

  const basicDa =
    num(clone.basicPlusDaInr) ||
    num(clone.basicSalary) ||
    num(incDed.BasicSalary);
  if (basicDa > 0) {
    profilePatch.basicPlusDaInr = basicDa;
    importedFields.push("Basic + DA");
  }

  const hra =
    num(clone.hraReceivedInr) ||
    num(clone.hraReceived) ||
    num(incDed.AllwncExemptUs10_13A) ||
    num(incDed.HouseRentAllowance);
  if (hra > 0) {
    profilePatch.hraReceivedInr = hra;
    importedFields.push("HRA");
  }

  // 2. Presumptive 44ADA / 44AD
  const gross44ADA =
    num(clone.presumptive44ADAGrossReceiptsInr) ||
    num(clone.grossReceipts44ADA) ||
    num((r.ScheduleBP as Record<string, unknown> | undefined)?.GrossReceipts44ADA);
  if (gross44ADA > 0) {
    profilePatch.presumptive44ADAGrossReceiptsInr = gross44ADA;
    importedFields.push("44ADA Gross Receipts");
  }

  // 3. Other Income (Interest + Dividends)
  const otherIncome =
    num(clone.otherIncomeInr) ||
    num(clone.otherIncome) ||
    num(incDed.IncomeOthSrc) ||
    num(incDed.OthersInc) ||
    sumArrayField(incDed.OthSrcOthNatOfInc, ["OthSrcOthAmount"]);
  if (otherIncome > 0) {
    profilePatch.otherIncomeInr = otherIncome;
    importedFields.push("Other Income / Interest / Dividends");
  }

  // 4. Equity Capital Gains
  const cgNode = (r.ScheduleCG ?? r.CapitalGains ?? clone) as Record<
    string,
    unknown
  >;
  const stcg =
    num(clone.stcgEquity111AInr) ||
    num(clone.stcgEquity) ||
    num(cgNode.ShortTermCapGain111A) ||
    num(cgNode.STCG15PctOr20Pct);
  if (stcg > 0) {
    profilePatch.stcgEquity111AInr = stcg;
    importedFields.push("Equity STCG (Sec 196/111A)");
  }

  const ltcg =
    num(clone.ltcgEquity112AInr) ||
    num(clone.ltcgEquity) ||
    num(cgNode.LongTermCapGain112A) ||
    num(cgNode.LTCG112A);
  if (ltcg > 0) {
    profilePatch.ltcgEquity112AInr = ltcg;
    importedFields.push("Equity LTCG (Sec 198/112A)");
  }

  // 5. Employer NPS
  const empNps =
    num(clone.employerNps80CCD2Inr) ||
    num(clone.employerNps) ||
    num(usrDed.Section80CCDEmployer) ||
    num(usrDed.Sec80CCD2);
  if (empNps > 0) {
    profilePatch.employerNps80CCD2Inr = empNps;
    importedFields.push("Employer NPS");
  }

  // 6. Old-Regime Deductions
  const dedPatch: Partial<TaxpayerProfile["oldRegimeDeductions"]> = {};
  const sec80c =
    num((clone.oldRegimeDeductions as Record<string, unknown> | undefined)?.sec80C_rawInr) ||
    num(clone.sec80C) ||
    num(usrDed.Section80C);
  if (sec80c > 0) {
    dedPatch.sec80C_rawInr = sec80c;
    importedFields.push("Sec 123 / 80C");
  }

  const sec80d =
    num((clone.oldRegimeDeductions as Record<string, unknown> | undefined)?.sec80D_selfInr) ||
    num(clone.sec80D) ||
    num(usrDed.Section80D);
  if (sec80d > 0) {
    dedPatch.sec80D_selfInr = sec80d;
    importedFields.push("Sec 126 / 80D");
  }

  const sec24b =
    num((clone.oldRegimeDeductions as Record<string, unknown> | undefined)?.homeLoan24BInr) ||
    num(clone.homeLoanInterest) ||
    num(incDed.TotalIncomeOfHP ? 0 : incDed.InterestPayableOnBorrowedCap);
  if (sec24b > 0) {
    dedPatch.homeLoan24BInr = sec24b;
    importedFields.push("Home Loan Interest");
  }

  if (Object.keys(dedPatch).length > 0) {
    profilePatch.oldRegimeDeductions = dedPatch as TaxpayerProfile["oldRegimeDeductions"];
  }

  // 7. TDS / TCS / Advance Tax Paid
  const taxPaidNode = (r.TaxPaid ?? r.TaxesPaid ?? clone) as Record<
    string,
    unknown
  >;
  const tdsNode = (r.ScheduleTDS1 ?? r.ScheduleTDS2 ?? clone.TDSonSalaries ?? clone.TDSonOthThanSals) as unknown;
  const tdsPaid =
    num(clone.tdsAndAdvanceTaxPaidInr) ||
    num(clone.tdsPaid) ||
    num(taxPaidNode.TotalTaxesPaid) ||
    num(taxPaidNode.TDS) + num(taxPaidNode.AdvanceTax) + num(taxPaidNode.TCS) ||
    sumArrayField(tdsNode, ["TotalTDSSal", "ClaimedTDS", "TaxDeducted"]);

  if (tdsPaid > 0) {
    profilePatch.tdsAndAdvanceTaxPaidInr = tdsPaid;
    importedFields.push("TDS / Advance Tax Paid");
  }

  return {
    profilePatch,
    importedFields,
    strippedPiiCount: piiCounter.count,
  };
}
