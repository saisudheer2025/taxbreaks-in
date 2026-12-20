"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Input, Select } from "@/components/ui/input";
import { PageHeader, PageShell } from "@/components/ui/page-header";
import {
  type Billed,
  type PricingLine,
  type PricingSection,
  type PricingState,
  type PricingTab,
  computeOverviewTotals,
  computeVsSugg,
  formatINR,
  formatPct,
  loadPricingState,
  savePricingState,
  resetPricingState,
} from "@/lib/pricing";

const TABS: Array<{ id: string; label: string }> = [
  { id: "overview", label: "Pricing Overview" },
  { id: "tax", label: "Income Tax & TDS" },
  { id: "gst", label: "GST & Books" },
  { id: "payroll", label: "Payroll & Statutory" },
  { id: "vendor", label: "Vendor Payments" },
  { id: "roc", label: "ROC & Advisory" },
];

function varianceBadge(n: number) {
  if (n > 1) return "text-cma-warn font-semibold";
  if (n < -1) return "text-cma-success font-semibold";
  return "text-cma-muted font-semibold";
}

export default function PricingPage() {
  const [state, setState] = useState<PricingState>(loadPricingState());
  const [exported, setExported] = useState(false);

  useEffect(() => {
    savePricingState(state);
  }, [state]);

  const tabsById = useMemo(() => {
    const map = new Map<string, PricingTab>();
    for (const t of state.tabs) map.set(t.id, t);
    return map;
  }, [state.tabs]);

  const overview = useMemo(
    () => computeOverviewTotals(state.recurring, state.oneTime, state.tabs),
    [state.recurring, state.oneTime, state.tabs],
  );

  const handleReset = () => {
    setState(resetPricingState());
    setExported(false);
  };

  const handleExport = () => {
    const summary = buildExportSummary(state, overview);
    const blob = new Blob([JSON.stringify(summary, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cma-os-pricing-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  const updateLine = useCallback(
    (tabId: string, sectionId: string, lineId: string, field: "qty" | "rate", value: number) => {
      setState((prev) => {
        const next = structuredClone(prev);
        const tab = next.tabs.find((t) => t.id === tabId);
        if (!tab) return prev;
        const section = tab.sections.find((s) => s.id === sectionId);
        if (!section) return prev;
        const line = section.lines.find((l) => l.id === lineId);
        if (!line) return prev;
        line[field] = value;
        line.total = Number((line.qty * line.rate).toFixed(2));
        return next;
      });
    },
    [],
  );

  const updateRecurring = useCallback(
    (id: string, field: "billed" | "yourPrice", value: Billed | number) => {
      setState((prev) => {
        const next = structuredClone(prev);
        const s = next.recurring.find((r) => r.id === id);
        if (!s) return prev;
        if (field === "billed") s.billed = value as Billed;
        else s.yourPrice = value as number;
        return next;
      });
    },
    [],
  );

  const updateOneTime = useCallback(
    (id: string, field: "yourPrice", value: number) => {
      setState((prev) => {
        const next = structuredClone(prev);
        const o = next.oneTime.find((x) => x.id === id);
        if (!o) return prev;
        o.yourPrice = value;
        return next;
      });
    },
    [],
  );

  return (
    <PageShell>
      <PageHeader
        title="Pricing Calculator"
        description="Audit your own service pricing — see if you're overcharging or undercharging vs suggested benchmarks."
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={handleExport}
            disabled={exported}
          >
            {exported ? "Exported ✓" : "Export Proposal"}
          </Button>
        }
      />

      {exported && (
        <Alert variant="success">Pricing summary exported to JSON.</Alert>
      )}

      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={handleReset}>
          Reset to Defaults
        </Button>
      </div>

      {/* Recurring services table (Overview) */}
      <Card>
        <div className="p-6 border-b border-cma-border/50">
          <h3 className="text-lg font-bold text-cma-ink mb-1">Recurring Services</h3>
          <p className="text-sm text-cma-muted">
            Suggested is auto-computed from each service tab. Edit your price to see variance.
          </p>
        </div>
        <div className="overflow-x-auto border border-cma-border rounded-lg">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-cma-border/50 bg-cma-surface-soft">
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Service</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-center">Billed</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Suggested</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Your price</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Annualized</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">vs Sugg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cma-border/50">
              {overview.rows.map((r) => {
                const tab = tabsById.get(r.tabId);
                return (
                  <tr key={r.id} className="hover:bg-cma-surface-soft transition-colors">
                    <td className="px-4 py-4 font-medium text-cma-ink">
                      {r.label} {tab ? `— ${tab.label}` : ""}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Select
                        value={r.billed}
                        onChange={(e) =>
                          updateRecurring(r.id, "billed", e.target.value as Billed)
                        }
                        className="w-24 text-xs bg-transparent border-none focus:ring-0"
                      >
                        <option value="Annual">Annual</option>
                        <option value="Monthly">Monthly</option>
                      </Select>
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">
                      {formatINR(r.suggested)}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink">
                      <Input
                        type="number"
                        value={r.yourPrice}
                        onChange={(e) =>
                          updateRecurring(r.id, "yourPrice", Number(e.target.value) || 0)
                        }
                        className="w-32 text-right bg-transparent border-none focus:ring-0 font-medium"
                      />
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums font-bold text-cma-ink">
                      {formatINR(r.annualized)}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums">
                      <span className={varianceBadge(r.vsSugg)}>
                        {formatPct(r.vsSugg)}
                      </span>
                    </td>
                  </tr>
                );
              })}
              <tr className="border-t border-cma-border bg-cma-surface-soft font-bold">
                <td className="px-4 py-4 text-cma-ink">TOTAL — ANNUAL</td>
                <td className="px-4 py-4 text-center" colSpan={2}></td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">
                  {formatINR(overview.suggestedAnnualTotal)}
                </td>
                <td className="px-4 py-4 text-right"></td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-ink">
                  {formatINR(overview.annualizedTotal)}
                </td>
                <td className="px-4 py-4 text-right tabular-nums">
                  <span className={varianceBadge(overview.firstYearDiff)}>
                    {formatPct(
                      computeVsSugg(
                        overview.annualizedTotal,
                        overview.suggestedAnnualTotal,
                      ),
                    )}
                  </span>
                </td>
              </tr>
              <tr className="bg-cma-surface">
                <td className="px-4 py-4 text-cma-muted">Monthly equivalent</td>
                <td className="px-4 py-4 text-center" colSpan={2}></td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-muted">
                  {formatINR(overview.suggestedAnnualTotal / 12)}
                </td>
                <td className="px-4 py-4 text-right"></td>
                <td className="px-4 py-4 text-right tabular-nums font-bold text-cma-ink">
                  {formatINR(overview.monthlyEquivalent)}
                </td>
                <td className="px-4 py-4 text-right"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* One-time services */}
      <Card className="mt-6">
        <div className="p-6 border-b border-cma-border/50">
          <h3 className="text-lg font-bold text-cma-ink mb-1">One-Time Services</h3>
          <p className="text-sm text-cma-muted">
            Setup, registrations, and one-off engagements.
          </p>
        </div>
        <div className="overflow-x-auto border border-cma-border rounded-lg">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-cma-border/50 bg-cma-surface-soft">
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">One-time</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Suggested</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Your price</th>
                <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Annualized</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cma-border/50">
              {overview.oneTimeYourPrice !== undefined &&
                state.oneTime.map((o) => (
                  <tr key={o.id} className="hover:bg-cma-surface-soft transition-colors">
                    <td className="px-4 py-4 font-medium text-cma-ink">{o.label}</td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">
                      {formatINR(o.suggested)}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink">
                      <Input
                        type="number"
                        value={o.yourPrice}
                        onChange={(e) =>
                          updateOneTime(o.id, "yourPrice", Number(e.target.value) || 0)
                        }
                        className="w-32 text-right bg-transparent border-none focus:ring-0 font-medium"
                      />
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums font-bold text-cma-ink">
                      {formatINR(o.yourPrice)}
                    </td>
                  </tr>
                ))}
              <tr className="border-t border-cma-border bg-cma-surface-soft font-bold">
                <td className="px-4 py-4 text-cma-ink">One-time total</td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">
                  {formatINR(overview.oneTimeSuggested)}
                </td>
                <td className="px-4 py-4 text-right"></td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-ink">
                  {formatINR(overview.oneTimeYourPrice)}
                </td>
              </tr>
              <tr className="bg-cma-surface font-bold">
                <td className="px-4 py-4 text-cma-ink">FIRST-YEAR TOTAL</td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">
                  {formatINR(overview.firstYearSuggested)}
                </td>
                <td className="px-4 py-4 text-right"></td>
                <td className="px-4 py-4 text-right tabular-nums text-cma-ink">
                  {formatINR(overview.firstYearAnnualized)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Service tabs */}
      <div className="mt-8 space-y-6">
        {TABS.filter((t) => t.id !== "overview").map((tab) => {
          const t = tabsById.get(tab.id);
          if (!t) return null;
          const annualTotal = Number(
            t.sections.reduce(
              (sum: number, s: PricingSection) => sum + sectionTotal(s),
              0,
            ).toFixed(2),
          );
          return (
            <Card key={tab.id} className="overflow-hidden">
              <div className="p-6 border-b border-cma-border/50 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-cma-ink">{tab.label}</h3>
                  <p className="text-sm text-cma-muted">
                    Edit Qty and Rate. Totals compute live.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-cma-muted">Tab Annual Total</div>
                  <div className="text-lg font-bold text-cma-ink tabular-nums">
                    {formatINR(annualTotal)}
                  </div>
                </div>
              </div>
              <div className="p-6">
                {t.sections.map((section: PricingSection) => (
                  <div key={section.id} className="mb-6">
                    <h4 className="text-sm font-semibold text-cma-ink-soft mb-3 uppercase tracking-wider">
                      {section.label}
                    </h4>
                    <div className="overflow-x-auto border border-cma-border rounded-lg">
                      <table className="w-full text-sm text-left border-collapse">
                        <thead>
                          <tr className="border-b border-cma-border/50 bg-cma-surface-soft">
                            <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Item</th>
                            <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-center w-16">Qty</th>
                            <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right w-24">Rate</th>
                            <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right w-24">Total</th>
                            <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-cma-border/50">
                          {section.lines.map((line: PricingLine) => (
                            <tr
                              key={line.id}
                              className="hover:bg-cma-surface-soft transition-colors"
                            >
                              <td className="px-4 py-3 text-cma-ink">{line.label}</td>
                              <td className="px-4 py-3 text-center tabular-nums">
                                <Input
                                  type="number"
                                  value={line.qty}
                                  onChange={(e) =>
                                    updateLine(tab.id, section.id, line.id, "qty", Number(e.target.value) || 0)
                                  }
                                  className="w-full text-right bg-transparent border-none focus:ring-0 text-sm"
                                />
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums text-cma-ink-soft">
                                <Input
                                  type="number"
                                  value={line.rate}
                                  onChange={(e) =>
                                    updateLine(tab.id, section.id, line.id, "rate", Number(e.target.value) || 0)
                                  }
                                  className="w-full text-right bg-transparent border-none focus:ring-0 text-sm"
                                />
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums font-medium text-cma-ink">
                                {formatINR(line.total)}
                              </td>
                              <td className="px-4 py-3 text-cma-muted text-xs">
                                {line.notes}
                              </td>
                            </tr>
                          ))}
                          <tr className="border-t border-cma-border bg-cma-surface-soft font-bold">
                            <td className="px-4 py-3 text-cma-ink">Subtotal</td>
                            <td className="px-4 py-3 text-center"></td>
                            <td className="px-4 py-3 text-right"></td>
                            <td className="px-4 py-3 text-right tabular-nums text-cma-ink">
                              {formatINR(sectionTotal(section))}
                            </td>
                            <td className="px-4 py-3 text-right"></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <p className="mt-8 text-xs text-cma-muted text-center">
        Stored in browser (localStorage). Reset to Defaults restores baseline Indian pricing benchmarks.
      </p>
    </PageShell>
  );
}

function sectionTotal(section: PricingSection): number {
  return Number(
    section.lines.reduce((sum: number, l: PricingLine) => sum + l.qty * l.rate, 0).toFixed(
      2,
    ),
  );
}

function buildExportSummary(
  state: PricingState,
  overview: ReturnType<typeof computeOverviewTotals>,
) {
  return {
    exportedAt: new Date().toISOString(),
    recurring: overview.rows,
    totals: {
      suggestedAnnual: overview.suggestedAnnualTotal,
      annualized: overview.annualizedTotal,
      monthlyEquivalent: overview.monthlyEquivalent,
      variancePct: computeVsSugg(
        overview.annualizedTotal,
        overview.suggestedAnnualTotal,
      ),
    },
    oneTime: {
      suggested: overview.oneTimeSuggested,
      yourPrice: overview.oneTimeYourPrice,
      annualized: overview.oneTimeYourPrice,
    },
    firstYear: {
      suggested: overview.firstYearSuggested,
      annualized: overview.firstYearAnnualized,
      variancePct: overview.firstYearDiff,
    },
    tabs: state.tabs.map((t) => ({
      id: t.id,
      label: t.label,
      annualTotal: Number(
        t.sections.reduce(
          (sum: number, s: PricingSection) => sum + sectionTotal(s),
          0,
        ).toFixed(2),
      ),
    })),
  };
}
