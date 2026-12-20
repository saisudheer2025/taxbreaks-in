"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import {
  DEFAULT_TAXPAYER_PROFILE,
  NEW_REGIME_SLABS_2026,
  compareRegimes,
} from "@tax-engine/core";
import { formatIndianWords, formatInr } from "@/lib/format";

type ScenarioTab = "salaried" | "deductions" | "freelancer";

const SCENARIO_TABS: Array<{ id: ScenarioTab; label: string }> = [
  { id: "salaried", label: "Salaried" },
  { id: "deductions", label: "80C + Rent" },
  { id: "freelancer", label: "Freelancer" },
];

const QUICK_AMOUNTS = [
  { label: "₹10L", amount: 1_000_000 },
  { label: "₹12.75L", amount: 1_275_000 },
  { label: "₹18L", amount: 1_800_000 },
  { label: "₹25L", amount: 2_500_000 },
  { label: "₹40L", amount: 4_000_000 },
] as const;

const SLAB_COLORS: Record<number, string> = {
  0: "bg-slate-300",
  5: "bg-emerald-400",
  10: "bg-sky-500",
  15: "bg-indigo-500",
  20: "bg-violet-500",
  25: "bg-amber-500",
  30: "bg-rose-500",
};

function computeNewRegimeSlabSlices(taxableIncome: number) {
  const income = Math.max(0, taxableIncome);
  if (income === 0) return [];
  let prev = 0;
  const slices: Array<{ ratePct: number; amount: number; sharePct: number }> = [];
  for (const band of NEW_REGIME_SLABS_2026) {
    if (income <= prev) break;
    const sliceAmount = Math.min(income, band.upTo) - prev;
    if (sliceAmount > 0) {
      slices.push({
        ratePct: Math.round(band.rate * 100),
        amount: sliceAmount,
        sharePct: (sliceAmount / income) * 100,
      });
    }
    prev = band.upTo;
  }
  return slices;
}

export function HomeQuickStartStrip() {
  const router = useRouter();
  const [scenario, setScenario] = useState<ScenarioTab>("salaried");
  const [salary, setSalary] = useState<number>(1_500_000);

  const comparison = useMemo(() => {
    if (scenario === "freelancer") {
      return compareRegimes({
        ...DEFAULT_TAXPAYER_PROFILE,
        grossSalaryInr: 0,
        presumptive44ADAGrossReceiptsInr: salary,
      });
    }
    const withDeductions = scenario === "deductions";
    return compareRegimes({
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: salary,
      basicPlusDaInr: withDeductions ? Math.round(salary * 0.45) : 0,
      hraReceivedInr: withDeductions ? 240_000 : 0,
      annualRentPaidInr: withDeductions ? 240_000 : 0,
      isMetroCity: true,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        sec80C_rawInr: withDeductions ? 150_000 : 0,
        sec80D_selfInr: withDeductions ? 25_000 : 0,
      },
    });
  }, [salary, scenario]);

  const newR = comparison.newRegime;
  const oldR = comparison.oldRegime;
  const newTax = newR.totalTaxPayableInr;
  const oldTax = oldR.totalTaxPayableInr;
  const newWins = comparison.recommendedRegime === "new";
  const oldWins = comparison.recommendedRegime === "old";
  const activeR = oldWins ? oldR : newR;
  const totalDeductions = Math.max(0, activeR.grossIncomeInr - activeR.normalTaxableIncomeInr);
  const slabSlices = computeNewRegimeSlabSlices(newR.normalTaxableIncomeInr);

  function goCompare(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/compare?salary=${Math.max(0, Math.round(salary))}`);
  }

  return (
    <form
      onSubmit={goCompare}
      aria-label="Interactive salary tax estimator"
      className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-[0_12px_40px_rgba(15,23,42,0.07)] space-y-3.5"
    >
      {/* StanfordTax-inspired interactive scenario pill switcher */}
      <div
        role="tablist"
        aria-label="Taxpayer scenario"
        className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
      >
        {SCENARIO_TABS.map((tab) => {
          const active = scenario === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setScenario(tab.id)}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-white text-emerald-800 shadow-xs ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Top Income Header + Editable Box */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            {scenario === "freelancer"
              ? "Sec 58 / 44ADA · 50% Presumptive"
              : "Instant Regime Check"}
          </span>
          <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
            {scenario === "freelancer" ? "Gross receipts: " : "Annual income: "}
            <span className="text-emerald-600">{formatIndianWords(salary)}</span>
          </p>
        </div>

        <div className="relative shrink-0">
          <label htmlFor="home-quick-salary" className="sr-only">
            Annual income in rupees
          </label>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
            ₹
          </span>
          <input
            id="home-quick-salary"
            type="text"
            inputMode="numeric"
            value={salary ? salary.toLocaleString("en-IN") : ""}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^\d]/g, "");
              const parsed = cleaned ? Number(cleaned) : 0;
              setSalary(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
            }}
            className="w-full sm:w-40 pl-7 pr-3 py-2 text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:outline-none tabular-nums"
          />
        </div>
      </div>

      {/* Interactive Range Slider */}
      <div className="space-y-2.5">
        <input
          type="range"
          aria-label="Slide annual income"
          min={400_000}
          max={5_000_000}
          step={25_000}
          value={Math.min(5_000_000, Math.max(400_000, salary))}
          onChange={(e) => setSalary(Number(e.target.value))}
          className="fintech-slider w-full"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => setSalary(q.amount)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer tabular-nums ${
                salary === q.amount
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* StanfordTax-inspired highlighted winner comparison cards */}
      <div className="grid grid-cols-2 gap-3">
        <div
          className={`rounded-xl border p-3.5 transition-all ${
            newWins
              ? "border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/20"
              : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">New Regime</span>
            {newWins && (
              <span className="whitespace-nowrap rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Best
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {formatInr(newTax)}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            Taxable {formatIndianWords(newR.normalTaxableIncomeInr)}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 transition-all ${
            oldWins
              ? "border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500/20"
              : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">Old Regime</span>
            {oldWins && (
              <span className="whitespace-nowrap rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Best
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {formatInr(oldTax)}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            Taxable {formatIndianWords(oldR.normalTaxableIncomeInr)}
          </p>
        </div>
      </div>

      {/* Holistiplan-inspired Tax Equation Card + Stacked Slab Bar */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] font-medium text-slate-600 tabular-nums pb-2 border-b border-slate-200/80">
          <span className="whitespace-nowrap">
            Gross <strong className="text-slate-900">{formatIndianWords(activeR.grossIncomeInr)}</strong>
          </span>
          <span className="whitespace-nowrap">
            <span className="text-slate-400">−</span> Deductions <strong className="text-emerald-700">{formatIndianWords(totalDeductions)}</strong>
          </span>
          <span className="whitespace-nowrap">
            <span className="text-slate-400">=</span> Taxable <strong className="text-slate-900">{formatIndianWords(activeR.normalTaxableIncomeInr)}</strong>
          </span>
        </div>

        {/* Stacked New Regime tax slab bar */}
        {slabSlices.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
              {slabSlices.map((s) => (
                <div
                  key={s.ratePct}
                  title={`${s.ratePct}% slab: ${formatInr(s.amount)}`}
                  style={{ width: `${s.sharePct}%` }}
                  className={`${SLAB_COLORS[s.ratePct] ?? "bg-slate-400"} border-r border-white last:border-r-0 transition-all duration-300`}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium text-slate-500 tabular-nums">
              {slabSlices.map((s) => (
                <span key={s.ratePct} className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span
                    className={`h-2 w-2 rounded-full ${SLAB_COLORS[s.ratePct] ?? "bg-slate-400"}`}
                  />
                  {s.ratePct}% slab
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1 text-xs sm:text-sm font-bold text-emerald-700 tabular-nums">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {newTax === 0 && oldTax === 0
                ? "Zero tax in both regimes!"
                : comparison.recommendedRegime === "tie"
                  ? `Both regimes equal (${formatInr(newTax)})`
                  : `${newWins ? "New" : "Old"} Regime saves ${formatInr(comparison.annualSavingsInr)}/yr`}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>Personalize with rent, 80C &amp; Form 16</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
