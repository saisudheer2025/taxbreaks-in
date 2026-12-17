"use client";

import { useMemo, useState } from "react";
import { Building2, Clock, Users } from "lucide-react";
import {
  compareCorporateTax115baa,
  computeMsme43bhCutoff,
  computePartnerRemuneration40b,
} from "@tax-engine/core";
import { formatIndiaDate, formatInr } from "@/lib/format";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";

type BizToolMode = "llp" | "msme" | "corp";

export function BusinessEntityCalculators() {
  const [mode, setMode] = useState<BizToolMode>("llp");

  // 1. LLP / Partnership 40(b)
  const [bookProfit, setBookProfit] = useState(2_000_000);
  const remun = useMemo(
    () => computePartnerRemuneration40b(bookProfit),
    [bookProfit]
  );

  // 2. MSME 43B(h)
  const [invoiceDate, setInvoiceDate] = useState("2027-02-01");
  const [hasAgreement, setHasAgreement] = useState(true);
  const [agreedDays, setAgreedDays] = useState(45);
  const msme = useMemo(
    () =>
      computeMsme43bhCutoff({
        invoiceDateIso: invoiceDate,
        hasWrittenAgreement: hasAgreement,
        agreedDays,
      }),
    [invoiceDate, hasAgreement, agreedDays]
  );

  // 3. Domestic Company 115BAA
  const [corpProfit, setCorpProfit] = useState(20_000_000);
  const [below400Cr, setBelow400Cr] = useState(true);
  const corp = useMemo(
    () =>
      compareCorporateTax115baa({
        taxableProfitInr: corpProfit,
        turnoverBelow400Cr: below400Cr,
      }),
    [corpProfit, below400Cr]
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
        <ToggleChipGroup
          question="Which business check do you want to run?"
          value={mode}
          onChange={(v) => setMode(v as BizToolMode)}
          columns={3}
          options={[
            {
              value: "llp",
              label: "LLP Partner Salary",
              sub: "Sec 35(e) / 40(b) cap",
              icon: <Users className="w-4 h-4" />,
            },
            {
              value: "msme",
              label: "MSME 43B(h) Cutoff",
              sub: "15 / 45-day payment rule",
              icon: <Clock className="w-4 h-4" />,
            },
            {
              value: "corp",
              label: "Pvt Ltd 22% Tax",
              sub: "Sec 200 / 115BAA check",
              icon: <Building2 className="w-4 h-4" />,
            },
          ]}
        />
      </div>

      {mode === "llp" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Working-Partner Remuneration (Sec 35(e) / 40(b))
            </h2>
            <SliderNumberInput
              id="biz-40b-profit"
              label="Book Profit (before partner salary)"
              hint="First ₹6 Lakh book profit allows 90% (or ₹3L) partner salary."
              value={bookProfit}
              max={10_000_000}
              step={100_000}
              onChange={setBookProfit}
            />
          </div>

          <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 tabular-nums shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Maximum Deductible Partner Salary
            </p>
            <p className="text-3xl sm:text-4xl font-bold text-emerald-400">
              {formatInr(remun.totalMaxRemunerationInr)}
            </p>
            <p className="text-xs text-slate-300">
              Firm tax shielded at 31.2%:{" "}
              <strong className="text-white">{formatInr(remun.firmTaxAt312PctSavedInr)}</strong>
            </p>
          </div>
        </div>
      )}

      {mode === "msme" && (
        <div id="biz-43bh" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              MSME / Udyam 43B(h) Cutoff Checker
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label htmlFor="biz-msme-date" className="block">
                <span className="font-semibold text-slate-800 block mb-1.5">
                  Invoice / acceptance date
                </span>
                <input
                  id="biz-msme-date"
                  name="invoiceDate"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                />
              </label>

              <label htmlFor="biz-msme-days" className="block">
                <span className="font-semibold text-slate-800 block mb-1.5">
                  Agreed credit days (max 45)
                </span>
                <input
                  id="biz-msme-days"
                  name="agreedDays"
                  type="number"
                  min={1}
                  max={45}
                  disabled={!hasAgreement}
                  value={hasAgreement ? agreedDays : 15}
                  onChange={(e) =>
                    setAgreedDays(
                      Math.max(1, Math.min(45, Number(e.target.value) || 15))
                    )
                  }
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 disabled:opacity-60 tabular-nums"
                />
              </label>
            </div>

            <ToggleChipGroup
              question="Do you have a written payment agreement with this vendor?"
              value={hasAgreement ? "yes" : "no"}
              onChange={(v) => setHasAgreement(v === "yes")}
              options={[
                { value: "yes", label: "Yes (up to 45 days)" },
                { value: "no", label: "No (15-day statutory cap)" },
              ]}
            />
          </div>

          <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-2.5 tabular-nums shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Payment Deadline ({msme.effectiveCreditDays} days)
            </p>
            <p
              className={`text-2xl sm:text-3xl font-bold ${
                msme.dueBeforeFyClose ? "text-amber-300" : "text-emerald-400"
              }`}
            >
              Pay by {formatIndiaDate(msme.dueDateIso)}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">{msme.guidance}</p>
          </div>
        </div>
      )}

      {mode === "corp" && (
        <div id="biz-115baa" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Domestic Company: 22% Sec 200 (115BAA) vs. Normal
            </h2>
            <SliderNumberInput
              id="biz-corp-profit"
              label="Taxable Corporate Profit"
              value={corpProfit}
              max={50_000_000}
              step={500_000}
              onChange={setCorpProfit}
            />

            <ToggleChipGroup
              question="Is annual company turnover ≤ ₹400 Crore?"
              value={below400Cr ? "yes" : "no"}
              onChange={(v) => setBelow400Cr(v === "yes")}
              options={[
                { value: "yes", label: "Yes (≤ ₹400 Cr → 25% base)" },
                { value: "no", label: "No (> ₹400 Cr → 30% base)" },
              ]}
            />
          </div>

          <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 tabular-nums shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Corporate Tax Verdict
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-400">
              {corp.recommended === "115baa"
                ? `115BAA saves ${formatInr(corp.savingsInr)} + 0% MAT`
                : corp.recommended === "normal"
                  ? `Normal slab saves ${formatInr(corp.savingsInr)}`
                  : "Both options equal"}
            </p>
            <div className="space-y-1 text-xs text-slate-300 pt-1">
              <p className="flex justify-between">
                <span>Sec 200 / 115BAA ({corp.effectiveRate115baaPct}%):</span>
                <strong className="text-white">{formatInr(corp.tax115baaInr)}</strong>
              </p>
              <p className="flex justify-between">
                <span>Normal Rate ({corp.effectiveRateNormalPct}%):</span>
                <strong className="text-white">{formatInr(corp.normalTaxInr)}</strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
