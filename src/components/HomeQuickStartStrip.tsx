"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import {
  DEFAULT_TAXPAYER_PROFILE,
  compareRegimes,
} from "@tax-engine/core";
import { formatIndianWords, formatInr } from "@/lib/format";

const QUICK_SALARIES = [
  { label: "₹10L", amount: 1_000_000 },
  { label: "₹12.75L", amount: 1_275_000 },
  { label: "₹18L", amount: 1_800_000 },
  { label: "₹25L", amount: 2_500_000 },
  { label: "₹40L", amount: 4_000_000 },
] as const;

export function HomeQuickStartStrip() {
  const router = useRouter();
  const [salary, setSalary] = useState<number>(1_500_000);
  const [includeSampleDeductions, setIncludeSampleDeductions] = useState(false);

  const comparison = useMemo(() => {
    return compareRegimes({
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: salary,
      basicPlusDaInr: includeSampleDeductions ? Math.round(salary * 0.45) : 0,
      hraReceivedInr: includeSampleDeductions ? 240_000 : 0,
      annualRentPaidInr: includeSampleDeductions ? 240_000 : 0,
      isMetroCity: true,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        sec80C_rawInr: includeSampleDeductions ? 150_000 : 0,
        sec80D_selfInr: includeSampleDeductions ? 25_000 : 0,
      },
    });
  }, [salary, includeSampleDeductions]);

  const newTax = comparison.newRegime.totalTaxPayableInr;
  const oldTax = comparison.oldRegime.totalTaxPayableInr;
  const maxTax = Math.max(1, newTax, oldTax);
  const newBarPct = newTax === 0 ? 0 : Math.max(6, Math.round((newTax / maxTax) * 100));
  const oldBarPct = oldTax === 0 ? 0 : Math.max(6, Math.round((oldTax / maxTax) * 100));

  function goCompare(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/compare?salary=${Math.max(0, Math.round(salary))}`);
  }

  return (
    <form
      onSubmit={goCompare}
      aria-label="Interactive salary tax estimator"
      className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] space-y-5"
    >
      {/* Top Income Header + Editable Box */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Instant Regime Check
          </span>
          <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
            Annual income:{" "}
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
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={salary || ""}
            onChange={(e) => {
              const parsed = Number(e.target.value);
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
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_SALARIES.map((q) => (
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
          <button
            type="button"
            onClick={() => setIncludeSampleDeductions((v) => !v)}
            aria-pressed={includeSampleDeductions}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-full border transition-colors cursor-pointer ${
              includeSampleDeductions
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-white text-slate-500 border-slate-200 hover:text-slate-800"
            }`}
          >
            {includeSampleDeductions ? "✓ With 80C + Rent" : "+ Test with 80C & Rent"}
          </button>
        </div>
      </div>

      {/* Live Visual Bar Comparison */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span className="text-slate-700">New Regime Tax</span>
            <span className="text-slate-900">{formatInr(newTax)}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${newBarPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span className="text-slate-700">Old Regime Tax</span>
            <span className="text-slate-900">{formatInr(oldTax)}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-500 transition-all duration-300"
              style={{ width: `${oldBarPct}%` }}
            />
          </div>
        </div>

        {/* Live Winner Callout */}
        <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-700 tabular-nums">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {newTax === 0 && oldTax === 0
                ? "Zero tax in both regimes!"
                : comparison.recommendedRegime === "tie"
                  ? `Both regimes equal (${formatInr(newTax)})`
                  : `${
                      comparison.recommendedRegime === "new" ? "New" : "Old"
                    } Regime saves ${formatInr(comparison.annualSavingsInr)}/yr`}
            </span>
          </div>
          {newTax === 0 && comparison.recommendedRegime === "new" && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 whitespace-nowrap">
              ₹0 tax
            </span>
          )}
        </div>
      </div>

      {/* Primary Action */}
      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>Personalize with my rent, 80C &amp; Form 16</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
