import { describe, expect, it } from "vitest";
import { formatDeadlineSummary, formatIndiaDate, formatIndianWords, formatInr, formatWhatsAppShareUrl } from "./format";
import { normalizeForm16PdfText } from "./client-pdf-import";

describe("formatIndianWords", () => {
  it("formats zero and invalid numbers safely", () => {
    expect(formatIndianWords(0)).toBe("₹0");
    expect(formatIndianWords(-500)).toBe("₹0");
    expect(formatIndianWords(Number.NaN)).toBe("₹0");
  });

  it("formats sub-lakh amounts in rupees or thousands", () => {
    expect(formatIndianWords(850)).toBe("₹850");
    expect(formatIndianWords(75_000)).toBe("₹75 Thousand");
    expect(formatIndianWords(50_500)).toBe("₹50.5 Thousand");
  });

  it("formats lakhs using singular/plural Indian notation", () => {
    expect(formatIndianWords(1_00_000)).toBe("₹1 Lakh");
    expect(formatIndianWords(1_50_000)).toBe("₹1.5 Lakhs");
    expect(formatIndianWords(12_75_000)).toBe("₹12.75 Lakhs");
    expect(formatIndianWords(24_00_000)).toBe("₹24 Lakhs");
  });

  it("formats crores cleanly without trailing decimal zeroes", () => {
    expect(formatIndianWords(1_00_00_000)).toBe("₹1 Crore");
    expect(formatIndianWords(1_50_00_000)).toBe("₹1.5 Crores");
    expect(formatIndianWords(5_00_00_000)).toBe("₹5 Crores");
  });

  it("keeps standard formatInr and formatIndiaDate intact", () => {
    expect(formatInr(12_75_000)).toBe("₹12,75,000");
    expect(formatIndiaDate("2026-07-31")).toBe("31 Jul 2026");
  });

  it("builds valid WhatsApp share URLs", () => {
    const url = formatWhatsAppShareUrl("New Regime saves ₹31,200");
    expect(url).toBe("https://wa.me/?text=New%20Regime%20saves%20%E2%82%B931%2C200");
  });
});

describe("formatDeadlineSummary", () => {
  it("returns clear deadline for mar_31", () => {
    expect(formatDeadlineSummary("mar_31")).toBe("Act before 31 Mar (End of Tax Year)");
  });

  it("returns clear deadline for jun_15", () => {
    expect(formatDeadlineSummary("jun_15")).toBe("From 15 Jun (Quarterly Advance Tax)");
  });

  it("returns clear deadline for jul_31", () => {
    expect(formatDeadlineSummary("jul_31")).toBe("Claim in ITR by 31 Jul");
  });

  it("returns clear non-ambiguous deadline for aug_31", () => {
    expect(formatDeadlineSummary("aug_31")).toBe("Claim in ITR by 31 Aug (non-audit business)");
  });

  it("returns clear deadline for oct_31", () => {
    expect(formatDeadlineSummary("oct_31")).toBe("Claim by 31 Oct (Audit cases)");
  });

  it("returns generic text for unknown deadline codes", () => {
    expect(formatDeadlineSummary("anytime")).toBe("Available year-round / at filing");
    expect(formatDeadlineSummary("")).toBe("Available year-round / at filing");
    expect(formatDeadlineSummary("unknown_code")).toBe("Available year-round / at filing");
  });
});

describe("normalizeForm16PdfText", () => {
  it("breaks flattened PDF Form 16 lines so statutory fields parse accurately and redacts PII", () => {
    const flattened =
      "Form 16 PAN ABCDE1234F Aadhaar 1234-5678-9012 Gross Salary 16,50,000 House rent allowance 1,80,000 Section 80C 1,50,000 Section 80D 25,000 Total tax deducted 1,42,000";
    const normalized = normalizeForm16PdfText(flattened);
    expect(normalized).not.toContain("ABCDE1234F");
    expect(normalized).not.toContain("1234-5678-9012");
    expect(normalized).toContain("Gross Salary 16,50,000");
    expect(normalized).toContain("\nHouse rent allowance 1,80,000");
    expect(normalized).toContain("\nTotal tax deducted 1,42,000");
  });
});
