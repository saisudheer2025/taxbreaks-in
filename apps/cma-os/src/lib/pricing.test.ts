import { describe, expect, it } from "vitest";
import {
  DEFAULT_RECURRING,
  DEFAULT_ONE_TIME,
  DEFAULT_TABS,
  computeOverviewTotals,
  computeAnnualized,
  computeVsSugg,
  newPricingState,
} from "./pricing";

describe("pricing", () => {
  it("computeAnnualized annual returns your price", () => {
    expect(computeAnnualized("Annual", 10000)).toBe(10000);
  });

  it("computeAnnualized monthly returns price * 12", () => {
    expect(computeAnnualized("Monthly", 1000)).toBe(12000);
  });

  it("computeVsSugg returns positive for overcharge", () => {
    expect(computeVsSugg(11000, 10000)).toBe(10);
  });

  it("computeVsSugg returns negative for undercharge", () => {
    expect(computeVsSugg(9000, 10000)).toBe(-10);
  });

  it("newPricingState returns defaults", () => {
    const state = newPricingState();
    expect(state.tabs).toHaveLength(5);
    expect(state.recurring).toHaveLength(5);
    expect(state.oneTime).toHaveLength(4);
  });

  it("overview totals sum correctly", () => {
    const totals = computeOverviewTotals(
      DEFAULT_RECURRING,
      DEFAULT_ONE_TIME,
      DEFAULT_TABS,
    );
    // Suggested annual = sum of tab annual totals
    const tabSum = Number(
      DEFAULT_TABS.reduce(
        (sum, t) => sum + t.sections.reduce((s2, s) => s2 + s.lines.reduce((s3, l) => s3 + l.qty * l.rate, 0), 0),
        0,
      ).toFixed(2),
    );
    expect(totals.suggestedAnnualTotal).toBe(tabSum);
    expect(totals.monthlyEquivalent).toBe(Number((totals.annualizedTotal / 12).toFixed(2)));
    expect(totals.firstYearSuggested).toBe(Number((tabSum + totals.oneTimeSuggested).toFixed(2)));
  });

  it("recurring suggested matches tab annual for annual billing", () => {
    const totals = computeOverviewTotals(
      DEFAULT_RECURRING,
      DEFAULT_ONE_TIME,
      DEFAULT_TABS,
    );
    const taxRow = totals.rows.find((r) => r.label === "Income Tax & TDS");
    const taxTab = DEFAULT_TABS.find((t) => t.id === "tax")!;
    const taxAnnual = Number(
      taxTab.sections.reduce(
        (sum, s) => sum + s.lines.reduce((s2, l) => s2 + l.qty * l.rate, 0),
        0,
      ).toFixed(2),
    );
    expect(taxRow!.suggested).toBe(taxAnnual);
  });
});
