"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { PageHeader, PageShell } from "@/components/ui/page-header";
import {
  getReconciliation,
  upsertReconciliation,
  lockReconciliation,
} from "@/lib/reconcile-crud";
import {
  buildReconciliationSummary,
  validateCAS,
  type CASValidatorInputs,
} from "@/lib/reconcile";
import { useEffect, useState } from "react";

type RecFields = {
  cost_profit: number;
  financial_profit: number;
  add_non_cost_incomes: number;
  less_non_cost_expenses: number;
  stock_valuation_diff: number;
};

type RecState = RecFields & {
  id: string;
  is_locked: boolean;
  unreconciled_diff: number;
} | null;

function formatINR(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function ReconcilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [clientId, setClientId] = useState<string>("");
  const fy = "2026-27";
  const [rec, setRec] = useState<RecState>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [casInputs, setCasInputs] = useState<CASValidatorInputs>({
    overhead_allocation_method: "machine_hours",
    utility_cost_share_of_total: 2,
    utility_sub_metered: true,
    scrap_netted_against_rm: false,
    stock_qty_tracked_separately: true,
    closing_stock_diff_vs_pnl: false,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const id = (await params).id;
      setClientId(id);
      try {
        setLoading(true);
        const r = await getReconciliation(id, fy);
        if (!cancelled && r) {
          setRec({
            id: r.id,
            cost_profit: r.cost_profit,
            financial_profit: r.financial_profit,
            add_non_cost_incomes: r.add_non_cost_incomes,
            less_non_cost_expenses: r.less_non_cost_expenses,
            stock_valuation_diff: r.stock_valuation_diff,
            is_locked: r.is_locked,
            unreconciled_diff: r.unreconciled_diff,
          });
        }
      } catch (e) {
        if (!cancelled)
          setMessage({
            kind: "error",
            text: e instanceof Error ? e.message : "Failed to load reconciliation",
          });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params, fy]);

  const summary = rec ? buildReconciliationSummary(rec) : null;

  const casResult = validateCAS(casInputs);

  const alertVariant = (kind: "success" | "error") =>
    kind === "success" ? "success" : "danger";

  const handleSave = async () => {
    if (!rec) return;
    setSaving(true);
    try {
      await upsertReconciliation(clientId, fy, {
        cost_profit: rec.cost_profit,
        financial_profit: rec.financial_profit,
        add_non_cost_incomes: rec.add_non_cost_incomes,
        less_non_cost_expenses: rec.less_non_cost_expenses,
        stock_valuation_diff: rec.stock_valuation_diff,
      });
      const updated = await getReconciliation(clientId, fy);
      if (!updated) return;
      setRec({
        id: updated.id,
        cost_profit: updated.cost_profit,
        financial_profit: updated.financial_profit,
        add_non_cost_incomes: updated.add_non_cost_incomes,
        less_non_cost_expenses: updated.less_non_cost_expenses,
        stock_valuation_diff: updated.stock_valuation_diff,
        is_locked: updated.is_locked,
        unreconciled_diff: updated.unreconciled_diff,
      });
      setMessage({ kind: "success", text: "Reconciliation saved" });
    } catch (e) {
      setMessage({
        kind: "error",
        text: e instanceof Error ? e.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLock = async () => {
    if (!rec || rec.unreconciled_diff !== 0) {
      setMessage({
        kind: "error",
        text: "Cannot lock: unreconciled difference must be zero.",
      });
      return;
    }
    try {
      await lockReconciliation(rec.id);
      setMessage({ kind: "success", text: "Reconciliation locked" });
    } catch (e) {
      setMessage({
        kind: "error",
        text: e instanceof Error ? e.message : "Lock failed",
      });
    }
  };

  const setField = (key: keyof RecFields, value: number) => {
    setRec((prev) => {
      if (!prev) return prev;
      return { ...prev, [key]: value };
    });
  };

  if (loading || !rec) {
    return (
      <PageShell>
        <PageHeader
          title="Financial vs Cost Reconciliation"
          description={loading ? "Loading&hellip;" : "No reconciliation found for this client/FY."}
        />
        {!loading && !rec && (
          <EmptyState
            title="No reconciliation yet"
            description="Add your first reconciliation record for this client."
            action={
              rec ? (
                <Button variant="primary" size="sm" onClick={handleSave}>
                  Save
                </Button>
              ) : null
            }
          />
        )}
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title="Financial vs Cost Reconciliation"
        description="Bridge cost profit to financial P&L. CRA-3 finalization blocked if unreconciled diff ≠ 0."
        action="Back to Client"
        href={`/clients/${clientId}`}
      />

      {message && (
        <Alert variant={alertVariant(message.kind)}>{message.text}</Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="p-6 border-b border-cma-border/50">
            <h3 className="text-lg font-bold text-cma-ink mb-2">Inputs</h3>
            <p className="text-xs text-cma-muted">
              Enter cost profit from cost accounts and financial profit from P&L.
            </p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Cost Profit (Cost Accounts)">
                <Input
                  type="number"
                  value={rec.cost_profit}
                  onChange={(e) => setField("cost_profit", Number(e.target.value) || 0)}
                />
              </Field>
              <Field label="Financial Profit (P&L)">
                <Input
                  type="number"
                  value={rec.financial_profit}
                  onChange={(e) => setField("financial_profit", Number(e.target.value) || 0)}
                />
              </Field>
              <Field label="Add: Non-Cost Incomes">
                <Input
                  type="number"
                  value={rec.add_non_cost_incomes}
                  onChange={(e) => setField("add_non_cost_incomes", Number(e.target.value) || 0)}
                />
              </Field>
              <Field label="Less: Non-Cost Expenses">
                <Input
                  type="number"
                  value={rec.less_non_cost_expenses}
                  onChange={(e) => setField("less_non_cost_expenses", Number(e.target.value) || 0)}
                />
              </Field>
              <Field label="Stock Valuation Diff">
                <Input
                  type="number"
                  value={rec.stock_valuation_diff}
                  onChange={(e) => setField("stock_valuation_diff", Number(e.target.value) || 0)}
                />
              </Field>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={saving || rec.is_locked}
                className="px-5 py-2.5 rounded-lg bg-cma-ink text-cma-surface font-medium disabled:opacity-60 hover:bg-cma-ink-soft shadow-sm"
              >
                {saving ? "Saving&hellip;" : "Save Reconciliation"}
              </button>
              {rec.unreconciled_diff === 0 && !rec.is_locked && (
                <button
                  onClick={handleLock}
                  className="px-5 py-2.5 rounded-lg border border-cma-border bg-cma-surface text-cma-ink-soft font-medium hover:bg-cma-surface-soft shadow-sm"
                >
                  Lock CRA-3
                </button>
              )}
            </div>
          </form>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-cma-primary" />
            <h3 className="text-lg font-bold text-cma-ink">Reconciliation Summary</h3>
          </div>
          {!summary ? null : (
            <div className="space-y-3">
              <SummaryRow label="Cost Profit" value={formatINR(summary.cost_profit)} />
              <SummaryRow
                label="Add: Non-Cost Incomes"
                value={formatINR(summary.add_non_cost_incomes)}
              />
              <SummaryRow
                label="Less: Non-Cost Expenses"
                value={formatINR(summary.less_non_cost_expenses)}
              />
              <SummaryRow
                label="Stock Valuation Diff"
                value={formatINR(summary.stock_valuation_diff)}
              />
              <div className="border-t border-cma-border/50 pt-3">
                <SummaryRow
                  label="Expected Financial Profit"
                  value={formatINR(summary.expected_financial_profit)}
                  bold
                />
                <SummaryRow
                  label="Actual Financial Profit"
                  value={formatINR(summary.actual_financial_profit)}
                  bold
                />
              </div>
              <div className={`p-3 rounded-lg ${
                summary.reconciled
                  ? "border-cma-success/20 bg-cma-success-light text-cma-success"
                  : "border-cma-warn/20 bg-cma-warn-light text-cma-warn"
              }`}>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span>Unreconciled Difference</span>
                  <span>{formatINR(Math.abs(summary.unreconciled_diff))}</span>
                </div>
                <p className="text-xs">
                  {summary.reconciled
                    ? "✓ Reconciled — CRA-3 can be finalized"
                    : "✗ Not reconciled — CRA-3 finalization blocked"}
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-6 p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-cma-accent" />
          <h3 className="text-lg font-bold text-cma-ink">CAS Validator (CAS-3 / 8 / 25)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Overhead Allocation Method">
            <Input
              type="select"
              value={casInputs.overhead_allocation_method}
              onChange={(e) => {
                setCasInputs((prev) => ({
                  ...prev,
                  overhead_allocation_method: e.target.value as CASValidatorInputs["overhead_allocation_method"],
                }));
              }}
            >
              <option value="machine_hours">Machine Hours</option>
              <option value="labor_hours">Labor Hours</option>
              <option value="production_volume">Production Volume</option>
              <option value="flat_percent_material">Flat % of Material Cost</option>
              <option value="other">Other</option>
            </Input>
          </Field>
          <Field label="Utility Cost Share of Total Cost (%)">
            <Input
              type="number"
              value={String(casInputs.utility_cost_share_of_total)}
              onChange={(e) => {
                setCasInputs((prev) => ({
                  ...prev,
                  utility_cost_share_of_total: Number(e.target.value) || 0,
                }));
              }}
            />
          </Field>
          <Field label="Utilities Sub-Metered / Unit Distribution">
            <Input
              type="checkbox"
              checked={casInputs.utility_sub_metered}
              onChange={(e) => {
                setCasInputs((prev) => ({ ...prev, utility_sub_metered: e.target.checked }));
              }}
            />
          </Field>
          <Field label="Scrap Netted Against Raw Material">
            <Input
              type="checkbox"
              checked={casInputs.scrap_netted_against_rm}
              onChange={(e) => {
                setCasInputs((prev) => ({ ...prev, scrap_netted_against_rm: e.target.checked }));
              }}
            />
          </Field>
          <Field label="Stock Quantity Tracked Separately">
            <Input
              type="checkbox"
              checked={casInputs.stock_qty_tracked_separately}
              onChange={(e) => {
                setCasInputs((prev) => ({ ...prev, stock_qty_tracked_separately: e.target.checked }));
              }}
            />
          </Field>
          <Field label="Closing Stock Diff vs Financial P&L">
            <Input
              type="checkbox"
              checked={casInputs.closing_stock_diff_vs_pnl}
              onChange={(e) => {
                setCasInputs((prev) => ({ ...prev, closing_stock_diff_vs_pnl: e.target.checked }));
              }}
            />
          </Field>
        </div>
        <div className="mt-4 p-3 rounded-lg border border-cma-border/50 bg-cma-surface-soft">
          <h4 className="text-sm font-semibold text-cma-ink mb-2">Validation Result</h4>
          {casResult.flags.length === 0 ? (
            <p className="text-sm text-cma-success">✓ No CAS compliance flags — compliant with CAS-3, CAS-8, CAS-25.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {casResult.flags.map((f, i) => (
                <li key={i} className={`flex items-start gap-2 ${
                  f.severity === "error" ? "text-cma-danger" : "text-cma-warn"
                }`}>
                  <span className="flex-shrink-0">{f.severity === "error" ? "✗" : "!"}</span>
                  <div>
                    <span className="font-semibold text-cma-ink">{f.standard}:</span>{" "}
                    {f.message}
                  </div>
                </li>
              ))}
              {casResult.blocking && (
                <p className="mt-2 text-xs text-cma-danger font-medium">
                  CRA-3 finalization blocked by CAS compliance errors.
                </p>
              )}
            </ul>
          )}
        </div>
      </Card>
    </PageShell>
  );
}

function SummaryRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex justify-between text-sm">
      <span className={bold ? "text-cma-ink-soft" : "text-cma-muted"}>{label}</span>
      <span className={`tabular-nums ${bold ? "font-bold text-cma-ink" : "text-cma-ink-soft"}`}>{value}</span>
    </div>
  );
}
