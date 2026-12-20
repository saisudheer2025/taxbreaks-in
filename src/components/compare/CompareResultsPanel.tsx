"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Printer,
  Target,
} from "lucide-react";
import type {
  BreakevenResult,
  ComparisonResult,
} from "@tax-engine/core";
import { formatInr, formatWhatsAppShareUrl } from "@/lib/format";
import { TaxTooltip } from "@/components/TaxTooltip";

export function CompareResultsPanel({
  result,
  breakeven,
}: {
  result: ComparisonResult;
  breakeven: BreakevenResult;
}) {
  const [tableOpen, setTableOpen] = useState(false);

  const shareOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://taxbreaks.in";
  const shareSummary = [
    "My FY 2026–27 Indian Income Tax Check (TaxBreaks.in):",
    result.recommendedRegime === "tie"
      ? `Both regimes tie at ${formatInr(result.newRegime.totalTaxPayableInr)}/year.`
      : `${
          result.recommendedRegime === "new" ? "New Regime" : "Old Regime"
        } wins — saves ${formatInr(result.annualSavingsInr)}/year.`,
    `New Regime tax: ${formatInr(result.newRegime.totalTaxPayableInr)} | Old Regime tax: ${formatInr(result.oldRegime.totalTaxPayableInr)}`,
    `Check yours free & privately: ${shareOrigin}/compare`,
  ].join("\n");

  const grossInr = Math.max(1, result.newRegime.grossIncomeInr);
  const newTax = result.newRegime.totalTaxPayableInr;
  const oldTax = result.oldRegime.totalTaxPayableInr;
  const newTakeHome = Math.max(0, result.newRegime.grossIncomeInr - newTax);
  const oldTakeHome = Math.max(0, result.oldRegime.grossIncomeInr - oldTax);
  const newTaxPct = Math.min(100, Math.round((newTax / grossInr) * 100));
  const oldTaxPct = Math.min(100, Math.round((oldTax / grossInr) * 100));

  const componentRows: Array<{
    label: string;
    n: number;
    o: number;
    bold?: boolean;
    glossaryKey?: "STANDARD_DEDUCTION" | "HRA" | "REBATE_156" | "MARGINAL_RELIEF" | "80CCD2";
  }> = [
    {
      label: "Gross income (incl. stocks)",
      n: result.newRegime.grossIncomeInr,
      o: result.oldRegime.grossIncomeInr,
    },
    {
      label: "Automatic salary deduction",
      n: -result.newRegime.standardDeductionInr,
      o: -result.oldRegime.standardDeductionInr,
      glossaryKey: "STANDARD_DEDUCTION",
    },
    {
      label: "HRA rent exemption",
      n: 0,
      o: -result.oldRegime.hraExemptionInr,
      glossaryKey: "HRA",
    },
    {
      label: "80C, 80D, loans & deductions",
      n: 0,
      o: -result.oldRegime.chapterDeductionsInr,
    },
    {
      label: "Employer NPS (80CCD(2))",
      n: -result.newRegime.employerNpsAllowedInr,
      o: -result.oldRegime.employerNpsAllowedInr,
      glossaryKey: "80CCD2",
    },
    {
      label: "Taxable normal income",
      n: result.newRegime.normalTaxableIncomeInr,
      o: result.oldRegime.normalTaxableIncomeInr,
      bold: true,
    },
    {
      label: "Slab income tax",
      n: result.newRegime.slabTaxInr,
      o: result.oldRegime.slabTaxInr,
    },
    {
      label: "Zero-tax rebate (Sec 156 / 87A)",
      n: -result.newRegime.rebate156Inr,
      o: -result.oldRegime.rebate156Inr,
      glossaryKey: "REBATE_156",
    },
    {
      label: "Marginal relief",
      n: -result.newRegime.marginalReliefInr,
      o: 0,
      glossaryKey: "MARGINAL_RELIEF",
    },
    {
      label: "Stock gains tax (STCG / LTCG)",
      n: result.newRegime.specialCapitalGainsTaxInr,
      o: result.oldRegime.specialCapitalGainsTaxInr,
    },
    {
      label: "Surcharge",
      n: result.newRegime.surchargeInr,
      o: result.oldRegime.surchargeInr,
    },
    {
      label: "4% Health & Education Cess",
      n: result.newRegime.cessInr,
      o: result.oldRegime.cessInr,
    },
  ];

  return (
    <div id="compare-results" className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
      {/* Hero Fintech Winner Card */}
      <div
        className={`rounded-2xl p-6 shadow-lg print-flat-card ${
          result.recommendedRegime === "tie"
            ? "bg-white border border-slate-200 text-slate-900"
            : "bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white"
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-80 mb-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Your FY 2026–27 Winner</span>
        </div>

        {result.recommendedRegime === "tie" ? (
          <p className="text-2xl font-bold tracking-tight">
            Both regimes tie at {formatInr(newTax)}
          </p>
        ) : (
          <>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              {result.recommendedRegime === "new" ? "New Regime" : "Old Regime"}{" "}
              saves you{" "}
              <span className="tabular-nums text-emerald-400">
                {formatInr(result.annualSavingsInr)}/yr
              </span>
            </p>
            <p className="text-xs opacity-80 mt-2 tabular-nums">
              New Tax: {formatInr(newTax)} ({result.newRegime.effectiveRatePct}%) ·
              Old Tax: {formatInr(oldTax)} ({result.oldRegime.effectiveRatePct}%)
            </p>
          </>
        )}

        <div className="no-print flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-current/15">
          <a
            href={formatWhatsAppShareUrl(shareSummary)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Share on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              result.recommendedRegime === "tie"
                ? "border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100"
                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print CA summary</span>
          </button>
        </div>
      </div>

      {/* Visual Take-Home vs Tax Paid Chart */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Visual Comparison · Keep vs. Tax
          </h3>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              You keep
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              Tax paid
            </span>
          </div>
        </div>

        {/* New Regime Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="font-semibold text-slate-900">
              New Regime{" "}
              {result.recommendedRegime === "new" && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-700">
                  Winner
                </span>
              )}
            </span>
            <span className="text-slate-600">
              Keep <strong className="text-slate-900">{formatInr(newTakeHome)}</strong> · Tax{" "}
              <strong className="text-rose-600">{formatInr(newTax)}</strong>
            </span>
          </div>
          <div className="h-3.5 w-full rounded-full bg-emerald-500 overflow-hidden flex justify-end">
            <div
              className="h-full bg-rose-400 transition-all duration-300"
              style={{ width: `${newTaxPct}%` }}
            />
          </div>
        </div>

        {/* Old Regime Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="font-semibold text-slate-900">
              Old Regime{" "}
              {result.recommendedRegime === "old" && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-700">
                  Winner
                </span>
              )}
            </span>
            <span className="text-slate-600">
              Keep <strong className="text-slate-900">{formatInr(oldTakeHome)}</strong> · Tax{" "}
              <strong className="text-rose-600">{formatInr(oldTax)}</strong>
            </span>
          </div>
          <div className="h-3.5 w-full rounded-full bg-emerald-500 overflow-hidden flex justify-end">
            <div
              className="h-full bg-rose-400 transition-all duration-300"
              style={{ width: `${oldTaxPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Plain-English Switch Tip */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs text-xs space-y-1">
        <div className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-emerald-700">
          <Target className="w-3.5 h-3.5" />
          <span>When does Old Regime beat New?</span>
        </div>
        <p className="text-sm font-semibold text-slate-900 tabular-nums">
          {breakeven.requiredOldDeductionsInr !== null
            ? `Old Regime only wins once your deductions (HRA + 80C + 80D) cross ${formatInr(breakeven.requiredOldDeductionsInr)}.`
            : "New Regime stays cheaper at every deduction level for this income."}
        </p>
        <p className="text-slate-500">{breakeven.note}</p>
      </div>

      {result.capClampsApplied.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Legal caps applied automatically</span>
          </div>
          {result.capClampsApplied.map((c) => (
            <p key={c.field} className="tabular-nums">
              {c.field}: entered {formatInr(c.enteredInr)} → capped at{" "}
              <strong>{formatInr(c.allowedInr)}</strong>
            </p>
          ))}
        </div>
      )}

      {/* Collapsible Full Calculation Table (open on Print, optional on screen) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setTableOpen((v) => !v)}
          aria-expanded={tableOpen}
          className="no-print w-full px-5 py-3.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <span>
            {tableOpen
              ? "Hide step-by-step tax calculation table"
              : "See full step-by-step tax calculation table"}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              tableOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className={tableOpen ? "block border-t border-slate-100" : "hidden print:block"}>
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold">Line item</th>
                <th className="text-right px-4 py-2.5 font-semibold whitespace-nowrap">
                  New
                </th>
                <th className="text-right px-4 py-2.5 font-semibold whitespace-nowrap">
                  Old
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {componentRows.map((row) => (
                <tr key={row.label} className={row.bold ? "bg-slate-50/70" : ""}>
                  <td
                    className={`px-4 py-2 text-slate-800 ${
                      row.bold ? "font-semibold" : ""
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 flex-wrap">
                      <span>{row.label}</span>
                      {row.glossaryKey && (
                        <TaxTooltip
                          glossaryKey={row.glossaryKey}
                          label={row.label}
                        />
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right text-slate-900 whitespace-nowrap">
                    {row.n === 0
                      ? "₹0"
                      : row.n < 0
                        ? `-${formatInr(Math.abs(row.n))}`
                        : formatInr(row.n)}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-900 whitespace-nowrap">
                    {row.o === 0
                      ? "₹0"
                      : row.o < 0
                        ? `-${formatInr(Math.abs(row.o))}`
                        : formatInr(row.o)}
                  </td>
                </tr>
              ))}

              <tr className="bg-slate-100 font-bold text-sm">
                <td className="px-4 py-3 text-slate-900">Total tax owed</td>
                <td className="px-4 py-3 text-right text-slate-900 whitespace-nowrap">
                  {formatInr(newTax)}
                </td>
                <td className="px-4 py-3 text-right text-slate-900 whitespace-nowrap">
                  {formatInr(oldTax)}
                </td>
              </tr>

              {result.newRegime.tdsAndAdvanceTaxPaidInr > 0 && (
                <>
                  <tr className="bg-white text-xs text-slate-500">
                    <td className="px-4 py-2">
                      Less: Tax already paid (TDS / Advance)
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      -{formatInr(result.newRegime.tdsAndAdvanceTaxPaidInr)}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      -{formatInr(result.oldRegime.tdsAndAdvanceTaxPaidInr)}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-semibold text-xs sm:text-sm border-t border-slate-200">
                    <td className="px-4 py-2.5 text-slate-900">
                      Still due / (Refund)
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right whitespace-nowrap ${
                        result.newRegime.netBalancePayableInr < 0
                          ? "text-emerald-700"
                          : "text-rose-600"
                      }`}
                    >
                      {result.newRegime.netBalancePayableInr < 0
                        ? `Refund ${formatInr(Math.abs(result.newRegime.netBalancePayableInr))}`
                        : formatInr(result.newRegime.netBalancePayableInr)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right whitespace-nowrap ${
                        result.oldRegime.netBalancePayableInr < 0
                          ? "text-emerald-700"
                          : "text-rose-600"
                      }`}
                    >
                      {result.oldRegime.netBalancePayableInr < 0
                        ? `Refund ${formatInr(Math.abs(result.oldRegime.netBalancePayableInr))}`
                        : formatInr(result.oldRegime.netBalancePayableInr)}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
