export type Reconciliation = {
  id: string;
  tenant_id: string;
  client_id: string;
  fy: string;
  cost_profit: number;
  financial_profit: number;
  add_non_cost_incomes: number;
  less_non_cost_expenses: number;
  stock_valuation_diff: number;
  unreconciled_diff: number;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
};

export type ReconciliationInputs = {
  cost_profit: number;
  financial_profit: number;
  add_non_cost_incomes: number;
  less_non_cost_expenses: number;
  stock_valuation_diff: number;
};

export function computeUnreconciledDiff(inputs: ReconciliationInputs): number {
  // Financial Profit = Cost Profit + Non-Cost Incomes - Non-Cost Expenses ± Stock Valuation Diff
  const expectedFinancial =
    inputs.cost_profit +
    inputs.add_non_cost_incomes -
    inputs.less_non_cost_expenses +
    inputs.stock_valuation_diff;
  // Unreconciled diff = Financial Profit (actual) - Expected Financial Profit
  return Number(
    (inputs.financial_profit - expectedFinancial).toFixed(2),
  );
}

export function isReconciled(diff: number): boolean {
  return Math.abs(diff) <= 0.005;
}

export type CASFlag = {
  standard: "CAS-3" | "CAS-8" | "CAS-25";
  severity: "info" | "warn" | "error";
  message: string;
  autoFixable: boolean;
};

export type CASValidationResult = {
  flags: CASFlag[];
  blocking: boolean;
};

export interface CASValidatorInputs {
  overhead_allocation_method:
    | "machine_hours"
    | "labor_hours"
    | "production_volume"
    | "flat_percent_material"
    | "other";
  utility_cost_share_of_total: number;
  utility_sub_metered: boolean;
  scrap_netted_against_rm: boolean;
  stock_qty_tracked_separately: boolean;
  closing_stock_diff_vs_pnl: boolean;
}

export function validateCAS(inputs: CASValidatorInputs): CASValidationResult {
  const flags: CASFlag[] = [];

  // CAS-3: Overheads allocated via flat % of material cost instead of Machine/Labor Hours/Production Volume
  if (
    inputs.overhead_allocation_method === "flat_percent_material" ||
    inputs.overhead_allocation_method === "other"
  ) {
    flags.push({
      standard: "CAS-3",
      severity: "error",
      message:
        "Overheads allocated on flat % of material cost. CAS-3 requires allocation on Machine Hours / Labor Hours / Production Volume.",
      autoFixable: false,
    });
  }

  // CAS-8: Utility cost >5% of total cost without sub-meter/unit distribution
  if (
    inputs.utility_cost_share_of_total > 5 &&
    !inputs.utility_sub_metered
  ) {
    flags.push({
      standard: "CAS-8",
      severity: "warn",
      message:
        "Utilities exceed 5% of total cost without sub-metering/unit distribution. CAS-8 requires unit-level tracking.",
      autoFixable: false,
    });
  }

  // CAS-25: Scrap/by-product netted against RM without separate qty tracking; closing stock diff vs P&L unreconciled
  if (inputs.scrap_netted_against_rm && !inputs.stock_qty_tracked_separately) {
    flags.push({
      standard: "CAS-25",
      severity: "error",
      message:
        "Scrap netted against raw material without separate quantity tracking. CAS-25 requires separate scrap/qty records.",
      autoFixable: false,
    });
  }
  if (inputs.closing_stock_diff_vs_pnl) {
    flags.push({
      standard: "CAS-25",
      severity: "error",
      message:
        "Closing stock differs from Financial P&L without reconciliation. CAS-25 requires inventory valuation reconciliation.",
      autoFixable: false,
    });
  }

  return {
    flags,
    blocking: flags.some((f) => f.severity === "error"),
  };
}

export type ReconciliationSummary = {
  cost_profit: number;
  add_non_cost_incomes: number;
  less_non_cost_expenses: number;
  stock_valuation_diff: number;
  expected_financial_profit: number;
  actual_financial_profit: number;
  unreconciled_diff: number;
  reconciled: boolean;
};

export function buildReconciliationSummary(
  inputs: ReconciliationInputs,
): ReconciliationSummary {
  const expected_financial_profit =
    inputs.cost_profit +
    inputs.add_non_cost_incomes -
    inputs.less_non_cost_expenses +
    inputs.stock_valuation_diff;
  const unreconciled_diff = computeUnreconciledDiff(inputs);
  return {
    cost_profit: inputs.cost_profit,
    add_non_cost_incomes: inputs.add_non_cost_incomes,
    less_non_cost_expenses: inputs.less_non_cost_expenses,
    stock_valuation_diff: inputs.stock_valuation_diff,
    expected_financial_profit,
    actual_financial_profit: inputs.financial_profit,
    unreconciled_diff,
    reconciled: isReconciled(unreconciled_diff),
  };
}
