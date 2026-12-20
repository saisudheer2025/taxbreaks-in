import { describe, expect, it } from "vitest";
import {
  auditMsmeBatch,
  auditMsmeInvoice,
  computeSection16Interest,
  parseMsmeCsv,
  RBI_BANK_RATE_HISTORY,
  sanitizeCsvCell,
} from "../src/msme";

describe("MSME Section 37(2)(g) / 43B(h) & Section 16 Interest Engine", () => {
  it("keeps verified RBI Bank Rate timeline ordered with Dec 4, 2026 hike to 6.25%", () => {
    const latest = RBI_BANK_RATE_HISTORY[RBI_BANK_RATE_HISTORY.length - 1];
    expect(latest.from).toBe("2026-12-04");
    expect(latest.bankRatePct).toBe(6.25);
    expect(latest.to).toBeNull();
  });

  it("applies 15-day limit when no written agreement exists and disallows if unpaid by Mar 31", () => {
    const res = auditMsmeInvoice(
      {
        id: "INV-1",
        vendorName: "Apex Precision Tools",
        category: "small",
        acceptanceDate: "2027-02-01",
        hasWrittenAgreement: false,
        agreedCreditDays: 45,
        amountInr: 100000,
      },
      { fyEndDate: "2027-03-31", asOfDate: "2027-03-31", taxRatePct: 25.17 }
    );
    expect(res.effectiveCreditDays).toBe(15);
    expect(res.dueDate).toBe("2027-02-16");
    expect(res.status).toBe("DISALLOWED");
    expect(res.disallowedInr).toBe(100000);
    expect(res.extraTaxInr).toBe(25170);
    expect(res.section16InterestInr).toBeGreaterThan(0);
  });

  it("caps written credit period at 45 days even if contract says 60 days", () => {
    const res = auditMsmeInvoice(
      {
        id: "INV-2",
        vendorName: "Bharat Packaging",
        category: "micro",
        acceptanceDate: "2027-02-20",
        hasWrittenAgreement: true,
        agreedCreditDays: 60,
        amountInr: 200000,
        paymentDate: "2027-04-03",
      },
      { fyEndDate: "2027-03-31", asOfDate: "2027-04-05", taxRatePct: 25.17 }
    );
    expect(res.effectiveCreditDays).toBe(45);
    expect(res.dueDate).toBe("2027-04-06");
    expect(res.status).toBe("DEDUCTIBLE_APRIL_SAFE");
    expect(res.disallowedInr).toBe(0);
    expect(res.section16InterestInr).toBe(0);
  });

  it("excludes Medium enterprises and Wholesale/Retail Traders from disallowance and Sec 16 interest", () => {
    const medium = auditMsmeInvoice(
      {
        id: "INV-3",
        vendorName: "MidCap Alloys",
        category: "medium",
        acceptanceDate: "2026-10-01",
        hasWrittenAgreement: false,
        amountInr: 500000,
      },
      { fyEndDate: "2027-03-31", asOfDate: "2027-03-31", taxRatePct: 25.17 }
    );
    const trader = auditMsmeInvoice(
      {
        id: "INV-4",
        vendorName: "City Traders",
        category: "trader",
        acceptanceDate: "2026-10-01",
        hasWrittenAgreement: false,
        amountInr: 300000,
      },
      { fyEndDate: "2027-03-31", asOfDate: "2027-03-31", taxRatePct: 25.17 }
    );
    expect(medium.status).toBe("EXCLUDED");
    expect(medium.disallowedInr).toBe(0);
    expect(medium.section16InterestInr).toBe(0);
    expect(trader.status).toBe("EXCLUDED");
    expect(trader.disallowedInr).toBe(0);
    expect(trader.section16InterestInr).toBe(0);
  });

  it("splits Section 16 monthly-compounded interest across the Dec 4, 2026 RBI hike (5.50% -> 6.25%)", () => {
    const interest = computeSection16Interest(100000, "2026-11-15", "2026-12-20");
    expect(interest.slices.length).toBeGreaterThanOrEqual(2);
    expect(interest.slices.some((s) => s.bankRatePct === 5.5 && s.annualRatePct === 16.5)).toBe(true);
    expect(interest.slices.some((s) => s.bankRatePct === 6.25 && s.annualRatePct === 18.75)).toBe(true);
    // ~18 days at 16.5% + ~17 days at 18.75% on ₹1,00,000 (~₹1,690–₹1,760 with monthly rest)
    expect(interest.totalInterestInr).toBeGreaterThan(1650);
    expect(interest.totalInterestInr).toBeLessThan(1800);
  });

  it("marks overdue bills paid on or before Mar 31 as deductible with residual Sec 16 interest", () => {
    const res = auditMsmeInvoice(
      {
        id: "INV-5",
        vendorName: "Kiran Springs",
        category: "small",
        acceptanceDate: "2026-11-01",
        hasWrittenAgreement: false,
        amountInr: 100000,
        paymentDate: "2027-01-10",
      },
      { fyEndDate: "2027-03-31", asOfDate: "2027-03-31", taxRatePct: 25.17 }
    );
    expect(res.status).toBe("PAID_LATE_DEDUCTIBLE");
    expect(res.disallowedInr).toBe(0);
    expect(res.section16InterestInr).toBeGreaterThan(0);
  });

  it("aggregates batch totals and parses/sanitizes CSV safely", () => {
    const csv = [
      "id,vendor,category,acceptance_date,written_agreement,credit_days,amount,payment_date",
      "INV-A,=EvilVendor,small,2026-11-01,no,45,100000,",
      "INV-B,Safe Trader,trader,2026-11-01,no,15,50000,",
    ].join("\n");
    const parsed = parseMsmeCsv(csv);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.errors).toHaveLength(0);
    const batch = auditMsmeBatch(parsed.rows, {
      fyEndDate: "2027-03-31",
      asOfDate: "2027-03-31",
      taxRatePct: 25.17,
    });
    expect(batch.totals.disallowedInr).toBe(100000);
    expect(batch.totals.excludedCount).toBe(1);
    expect(sanitizeCsvCell("=cmd|' /C calc'!A0")).toBe("'=cmd|' /C calc'!A0");
    expect(sanitizeCsvCell("+SUM(A1)")).toBe("'+SUM(A1)");
  });
});
