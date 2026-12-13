"use client";

import { useMemo, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  computeCapitalLossSetOff,
  computeEquityCapitalGains,
} from "@tax-engine/core";
import { formatInr } from "@/lib/storage";

export function CapitalLossCalculator() {
  const [stcg, setStcg] = useState(150_000);
  const [ltcg, setLtcg] = useState(325_000);
  const [stcl, setStcl] = useState(100_000);
  const [ltcl, setLtcl] = useState(120_000);
  const [unexhaustedBasic, setUnexhaustedBasic] = useState(0);
  const [timelyFiled, setTimelyFiled] = useState(true);

  const lossResult = useMemo(
    () =>
      computeCapitalLossSetOff({
        stcgInr: stcg,
        ltcgInr: ltcg,
        stclCurrentAndBroughtForwardInr: stcl,
        ltclCurrentAndBroughtForwardInr: ltcl,
        filedOnOrBeforeDueDate263: timelyFiled,
      }),
    [stcg, ltcg, stcl, ltcl, timelyFiled]
  );

  const cgTax = useMemo(
    () =>
      computeEquityCapitalGains({
        stcgEquity111AInr: lossResult.netTaxableStcgInr,
        ltcgEquity112AInr: lossResult.netTaxableLtcgInr,
        unexhaustedBasicExemptionInr: unexhaustedBasic,
      }),
    [lossResult.netTaxableStcgInr, lossResult.netTaxableLtcgInr, unexhaustedBasic]
  );

  const taxWithCess = Math.round(cgTax.totalCapitalGainsTaxInr * 1.04);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
          <TrendingDown className="w-4 h-4" />
          <span>Realized Gains, Current Losses &amp; Brought-Forward Losses</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label htmlFor="cg-tool-stcg">
            <span className="font-medium text-[#141413] block mb-1">
              Equity STCG u/s 196 / 111A (₹)
            </span>
            <input
              id="cg-tool-stcg"
              type="number"
              min={0}
              step={1}
              value={stcg || ""}
              onChange={(e) => setStcg(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="cg-tool-ltcg">
            <span className="font-medium text-[#141413] block mb-1">
              Equity LTCG u/s 198 / 112A (₹)
            </span>
            <input
              id="cg-tool-ltcg"
              type="number"
              min={0}
              step={1}
              value={ltcg || ""}
              onChange={(e) => setLtcg(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="cg-tool-stcl">
            <span className="font-medium text-[#141413] block mb-1">
              Short-Term Loss (Current / B/F)
            </span>
            <input
              id="cg-tool-stcl"
              type="number"
              min={0}
              step={1}
              value={stcl || ""}
              onChange={(e) => setStcl(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="cg-tool-ltcl">
            <span className="font-medium text-[#141413] block mb-1">
              Long-Term Loss (Current / B/F)
            </span>
            <input
              id="cg-tool-ltcl"
              type="number"
              min={0}
              step={1}
              value={ltcl || ""}
              onChange={(e) => setLtcl(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="cg-tool-basic" className="sm:col-span-2">
            <span className="font-medium text-[#141413] block mb-1">
              Resident unexhausted basic exemption (optional, ₹4L New / ₹2.5L Old minus normal income)
            </span>
            <input
              id="cg-tool-basic"
              type="number"
              min={0}
              step={1}
              value={unexhaustedBasic || ""}
              placeholder="0"
              onChange={(e) => setUnexhaustedBasic(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
        </div>

        <label htmlFor="cg-tool-timely" className="flex items-center gap-2 text-xs text-[#141413] cursor-pointer">
          <input
            id="cg-tool-timely"
            type="checkbox"
            checked={timelyFiled}
            onChange={(e) => setTimelyFiled(e.target.checked)}
            className="w-4 h-4 rounded accent-[#141413]"
          />
          <span>Filed return on or before Sec 263(1) due date (required for 8-year carry-forward)</span>
        </label>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[#141413] text-white rounded-lg p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#fde68a]">
            <TrendingUp className="w-4 h-4 text-[#4ade80]" />
            <span>Net Equity Capital Gains Tax (incl. 4% cess)</span>
          </div>
          <p className="font-serif-display text-3xl font-medium tabular-nums">
            {formatInr(taxWithCess)}
          </p>
          <p className="text-xs text-white/75 tabular-nums">
            STCG tax (20%): {formatInr(cgTax.stcgTaxInr)} · LTCG tax (12.5% above ₹1.25L):{" "}
            {formatInr(cgTax.ltcgTaxInr)}
          </p>
        </div>

        <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-2.5 text-xs tabular-nums">
          <p className="font-semibold uppercase tracking-wider text-[#57534e]">
            Set-Off &amp; 8-Year Carry-Forward Breakdown
          </p>
          <div className="space-y-1.5">
            <p className="flex justify-between">
              <span className="text-[#57534e]">Net taxable STCG after loss set-off:</span>
              <strong className="text-[#141413]">{formatInr(lossResult.netTaxableStcgInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Net taxable LTCG before ₹1.25L exemption:</span>
              <strong className="text-[#141413]">{formatInr(lossResult.netTaxableLtcgInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Sec 198(2) ₹1,25,000 LTCG exemption used:</span>
              <strong className="text-[#166534]">{formatInr(cgTax.ltcgExemptInr)}</strong>
            </p>
            <p className="flex justify-between pt-2 border-t border-[#f3ede2]">
              <span className="text-[#57534e]">Carry-forward STCL (8 tax years):</span>
              <strong className="text-[#166534]">{formatInr(lossResult.carryForwardStclInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Carry-forward LTCL (8 tax years):</span>
              <strong className="text-[#166534]">{formatInr(lossResult.carryForwardLtclInr)}</strong>
            </p>
            {lossResult.forfeitedLossInr > 0 && (
              <p className="text-[#c23b22] font-medium">
                Carry-forward forfeited (belated ITR): {formatInr(lossResult.forfeitedLossInr)}
              </p>
            )}
          </div>
          <p className="text-[11px] text-[#57534e] pt-1">{lossResult.explanation}</p>
        </div>
      </div>
    </div>
  );
}
