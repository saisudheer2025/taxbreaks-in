import { createSupabaseClient } from "@/lib/supabase";
import type { Reconciliation } from "@/lib/reconcile";

export async function getReconciliation(
  clientId: string,
  fy: string,
): Promise<Reconciliation | null> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("reconciliations")
    .select("*")
    .eq("client_id", clientId)
    .eq("fy", fy)
    .single();
  if (error) return null;
  return data as Reconciliation;
}

export async function upsertReconciliation(clientId: string, fy: string, inputs: {
  cost_profit: number;
  financial_profit: number;
  add_non_cost_incomes: number;
  less_non_cost_expenses: number;
  stock_valuation_diff: number;
}) {
  const supabase = createSupabaseClient();
  const unreconciled_diff = (
    inputs.financial_profit -
    (inputs.cost_profit +
      inputs.add_non_cost_incomes -
      inputs.less_non_cost_expenses +
      inputs.stock_valuation_diff)
  );
  const { data, error } = await supabase
    .from("reconciliations")
    .upsert(
      {
        client_id: clientId,
        fy,
        cost_profit: inputs.cost_profit,
        financial_profit: inputs.financial_profit,
        add_non_cost_incomes: inputs.add_non_cost_incomes,
        less_non_cost_expenses: inputs.less_non_cost_expenses,
        stock_valuation_diff: inputs.stock_valuation_diff,
        unreconciled_diff: Number(unreconciled_diff.toFixed(2)),
        is_locked: Math.abs(unreconciled_diff) > 0.005,
      },
      { onConflict: "client_id, fy" },
    )
    .select()
    .single();
  if (error) throw error;
  return data as Reconciliation;
}

export async function lockReconciliation(id: string) {
  const supabase = createSupabaseClient();
  const { error } = await supabase
    .from("reconciliations")
    .update({ is_locked: true })
    .eq("id", id);
  if (error) throw error;
}
