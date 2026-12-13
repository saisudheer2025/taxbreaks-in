"use client";

import { useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import {
  compareCorporateTax115baa,
  computeMsme43bhCutoff,
  computePartnerRemuneration40b,
} from "@tax-engine/core";
import { formatIndiaDate, formatInr } from "@/lib/format";

export function BusinessEntityCalculators() {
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
    <section className="no-print pt-4 border-t border-[#e4dccf] space-y-4">
      <div className="flex items-start sm:items-center gap-2">
        <Building2 className="w-4 h-4 text-[#a83226] shrink-0 mt-1 sm:mt-0" />
        <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
          Business Entity Calculators (LLP, MSME &amp; OPC / Pvt Ltd)
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: LLP / Firm 40(b) */}
        <div className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#a83226]">
              LLP & Partnership Firm
            </p>
            <h3 className="font-medium text-base text-[#1c1917]">
              Working-Partner Remuneration (Sec 35(e) / 40(b))
            </h3>
            <label htmlFor="biz-40b-profit" className="block">
              <span className="block text-xs font-medium text-[#1c1917]">
                Book profit (before partner salary)
              </span>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#57534e]">
                  ₹
                </span>
                <input
                  id="biz-40b-profit"
                  name="bookProfit"
                  type="number"
                  step={50000}
                  value={bookProfit}
                  onChange={(e) => setBookProfit(Number(e.target.value) || 0)}
                  className="w-full pl-7 pr-3 py-1.5 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </div>
            </label>
          </div>

          <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs space-y-1 tabular-nums">
            <p className="flex justify-between">
              <span className="text-[#57534e]">Max deductible salary:</span>
              <strong className="text-[#166534]">
                {formatInr(remun.totalMaxRemunerationInr)}
              </strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Firm tax shielded (31.2%):</span>
              <strong>{formatInr(remun.firmTaxAt312PctSavedInr)}</strong>
            </p>
          </div>
        </div>

        {/* Card 2: MSME 43B(h) */}
        <div id="biz-43bh" className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#a83226]">
              MSME / Udyam Vendor Rule
            </p>
            <h3 className="font-medium text-base text-[#1c1917]">
              43B(h) / Sec 37(2)(g) Cutoff Checker
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <label htmlFor="biz-msme-date" className="block">
                <span className="block text-xs font-medium text-[#1c1917]">
                  Invoice / acceptance
                </span>
                <input
                  id="biz-msme-date"
                  name="invoiceDate"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="mt-1 w-full px-2 py-1.5 text-xs rounded-md border border-[#e4dccf] bg-[#faf7f2]"
                />
              </label>

              <label htmlFor="biz-msme-days" className="block">
                <span className="block text-xs font-medium text-[#1c1917]">
                  Agreed days (max 45)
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
                  className="mt-1 w-full px-2 py-1.5 text-xs rounded-md border border-[#e4dccf] bg-[#faf7f2] disabled:opacity-60 tabular-nums"
                />
              </label>
            </div>
            <label
              htmlFor="biz-msme-agree"
              className="min-h-[36px] flex items-center gap-2 text-xs text-[#1c1917] py-1 cursor-pointer"
            >
              <input
                id="biz-msme-agree"
                name="hasAgreement"
                type="checkbox"
                checked={hasAgreement}
                onChange={(e) => setHasAgreement(e.target.checked)}
                className="w-4 h-4 shrink-0 rounded accent-[#141413]"
              />
              <span>Written payment agreement exists</span>
            </label>
          </div>

          <div
            className={`rounded border p-3 text-xs space-y-1 ${
              msme.dueBeforeFyClose
                ? "bg-[#fffbeb] border-[#fde68a] text-[#92400e]"
                : "bg-[#f0fdf4] border-[#bbf7d0] text-[#166534]"
            }`}
          >
            <p className="font-semibold tabular-nums">
              Pay by: {formatIndiaDate(msme.dueDateIso)} ({msme.effectiveCreditDays}{" "}
              days)
            </p>
            <p className="text-[11px] leading-snug">{msme.guidance}</p>
          </div>
        </div>

        {/* Card 3: Domestic Company 115BAA */}
        <div id="biz-115baa" className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#a83226]">
              Domestic Company (Pvt Ltd)
            </p>
            <h3 className="font-medium text-base text-[#1c1917]">
              22% Sec 200 (115BAA) vs. Normal Rate
            </h3>
            <label htmlFor="biz-corp-profit" className="block">
              <span className="block text-xs font-medium text-[#1c1917]">
                Taxable corporate profit
              </span>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#57534e]">
                  ₹
                </span>
                <input
                  id="biz-corp-profit"
                  name="corpProfit"
                  type="number"
                  min={0}
                  step={500000}
                  value={corpProfit || ""}
                  onChange={(e) =>
                    setCorpProfit(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full pl-7 pr-3 py-1.5 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </div>
            </label>
            <label
              htmlFor="biz-corp-turn"
              className="min-h-[36px] flex items-center gap-2 text-xs text-[#1c1917] py-1 cursor-pointer"
            >
              <input
                id="biz-corp-turn"
                name="below400Cr"
                type="checkbox"
                checked={below400Cr}
                onChange={(e) => setBelow400Cr(e.target.checked)}
                className="w-4 h-4 shrink-0 rounded accent-[#141413]"
              />
              <span>Turnover ≤ ₹400 Cr (25% normal base rate)</span>
            </label>
          </div>

          <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs space-y-1 tabular-nums">
            <p className="flex justify-between">
              <span className="text-[#57534e]">
                115BAA ({corp.effectiveRate115baaPct}%):
              </span>
              <strong>{formatInr(corp.tax115baaInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">
                Normal ({corp.effectiveRateNormalPct}%):
              </span>
              <strong>{formatInr(corp.normalTaxInr)}</strong>
            </p>
            <p className="pt-1 border-t border-[#e4dccf] font-semibold text-[#166534]">
              {corp.recommended === "115baa"
                ? `115BAA saves ${formatInr(corp.savingsInr)} + 0% MAT`
                : corp.recommended === "normal"
                ? `Normal slab saves ${formatInr(corp.savingsInr)}`
                : "Both options equal"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
