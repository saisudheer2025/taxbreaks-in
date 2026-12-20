import { describe, expect, it } from "vitest";
import {
  computeUnreconciledDiff,
  isReconciled,
  validateCAS,
  buildReconciliationSummary,
} from "./reconcile";

describe("reconciliation", () => {
  it("fully reconciled: diff is zero", () => {
    const diff = computeUnreconciledDiff({
      cost_profit: 1000000,
      financial_profit: 1150000,
      add_non_cost_incomes: 200000,
      less_non_cost_expenses: 50000,
      stock_valuation_diff: 0,
    });
    expect(diff).toBe(0);
    expect(isReconciled(diff)).toBe(true);
  });

  it("unreconciled: actual financial differs from expected", () => {
    const diff = computeUnreconciledDiff({
      cost_profit: 1000000,
      financial_profit: 1200000,
      add_non_cost_incomes: 200000,
      less_non_cost_expenses: 50000,
      stock_valuation_diff: 0,
    });
    // Expected = 1000000 + 200000 - 50000 + 0 = 1150000
    // Diff = 1200000 - 1150000 = 50000
    expect(diff).toBe(50000);
    expect(isReconciled(diff)).toBe(false);
  });

  it("stock valuation diff adjusts expected financial profit", () => {
    const diff = computeUnreconciledDiff({
      cost_profit: 1000000,
      financial_profit: 1120000,
      add_non_cost_incomes: 200000,
      less_non_cost_expenses: 50000,
      stock_valuation_diff: -30000,
    });
    // Expected = 1000000 + 200000 - 50000 + (-30000) = 1120000
    // Diff = 1120000 - 1120000 = 0
    expect(diff).toBe(0);
    expect(isReconciled(diff)).toBe(true);
  });

  it("buildReconciliationSummary computes all fields", () => {
    const s = buildReconciliationSummary({
      cost_profit: 1000000,
      financial_profit: 1200000,
      add_non_cost_incomes: 200000,
      less_non_cost_expenses: 50000,
      stock_valuation_diff: 0,
    });
    expect(s.expected_financial_profit).toBe(1150000);
    expect(s.actual_financial_profit).toBe(1200000);
    expect(s.unreconciled_diff).toBe(50000);
    expect(s.reconciled).toBe(false);
  });
});

describe("CAS validator", () => {
  it("CAS-3 error: flat % material overhead allocation", () => {
    const r = validateCAS({
      overhead_allocation_method: "flat_percent_material",
      utility_cost_share_of_total: 2,
      utility_sub_metered: true,
      scrap_netted_against_rm: false,
      stock_qty_tracked_separately: true,
      closing_stock_diff_vs_pnl: false,
    });
    expect(r.blocking).toBe(true);
    expect(r.flags.some((f) => f.standard === "CAS-3")).toBe(true);
    expect(r.flags[0].severity).toBe("error");
  });

  it("CAS-8 warn: utilities >5% without sub-metering", () => {
    const r = validateCAS({
      overhead_allocation_method: "machine_hours",
      utility_cost_share_of_total: 8,
      utility_sub_metered: false,
      scrap_netted_against_rm: false,
      stock_qty_tracked_separately: true,
      closing_stock_diff_vs_pnl: false,
    });
    expect(r.blocking).toBe(false);
    expect(r.flags.some((f) => f.standard === "CAS-8")).toBe(true);
    expect(r.flags[0].severity).toBe("warn");
  });

  it("CAS-25 errors: scrap netted + closing stock diff", () => {
    const r = validateCAS({
      overhead_allocation_method: "machine_hours",
      utility_cost_share_of_total: 2,
      utility_sub_metered: true,
      scrap_netted_against_rm: true,
      stock_qty_tracked_separately: false,
      closing_stock_diff_vs_pnl: true,
    });
    expect(r.blocking).toBe(true);
    const cas25 = r.flags.filter((f) => f.standard === "CAS-25");
    expect(cas25).toHaveLength(2);
    expect(cas25.every((f) => f.severity === "error")).toBe(true);
  });

  it("no flags: compliant inputs", () => {
    const r = validateCAS({
      overhead_allocation_method: "machine_hours",
      utility_cost_share_of_total: 2,
      utility_sub_metered: true,
      scrap_netted_against_rm: false,
      stock_qty_tracked_separately: true,
      closing_stock_diff_vs_pnl: false,
    });
    expect(r.flags).toHaveLength(0);
    expect(r.blocking).toBe(false);
  });
});
