"use client";

import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import {
  computeCapitalLossSetOff,
  computeEquityCapitalGains,
} from "@tax-engine/core";
import { formatInr } from "@/lib/storage";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";
import { WizardShell } from "@/components/ui/WizardShell";

export function CapitalLossCalculator() {
  const [step, setStep] = useState(1);
  const [showAll, setShowAll] = useState(false);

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
  const totalGains = Math.max(1, stcg + ltcg);
  const taxSharePct = Math.min(100, Math.round((taxWithCess / totalGains) * 100));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <WizardShell
          step={step}
          totalSteps={2}
          stepLabels={["Stock Gains", "Losses & Filing"]}
          onStepChange={setStep}
          showAll={showAll}
          onToggleShowAll={() => setShowAll((v) => !v)}
          onBack={() => setStep(1)}
          onNext={() => setStep(2)}
          nextLabel="Next: Losses & Carry-Forward"
        >
          {(showAll || step === 1) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                1. Realized stock &amp; equity MF gains
              </h2>

              <SliderNumberInput
                id="cg-tool-stcg"
                label="Short-Term Gains (sold < 12 months, 20%)"
                glossaryKey="STCG"
                value={stcg}
                max={2_000_000}
                step={10_000}
                onChange={setStcg}
              />

              <SliderNumberInput
                id="cg-tool-ltcg"
                label="Long-Term Gains (sold > 12 months, 12.5%)"
                hint="First ₹1.25 Lakh LTCG every year is 100% tax-free."
                glossaryKey="LTCG"
                value={ltcg}
                max={3_000_000}
                step={10_000}
                onChange={setLtcg}
              />
            </div>
          )}

          {(showAll || step === 2) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                2. Losses to offset &amp; filing status
              </h2>

              <SliderNumberInput
                id="cg-tool-stcl"
                label="Short-Term Loss (Current + Brought Forward)"
                hint="Can offset both STCG and LTCG."
                value={stcl}
                max={1_500_000}
                step={10_000}
                onChange={setStcl}
              />

              <SliderNumberInput
                id="cg-tool-ltcl"
                label="Long-Term Loss (Current + Brought Forward)"
                hint="Can only offset Long-Term Capital Gains."
                value={ltcl}
                max={1_500_000}
                step={10_000}
                onChange={setLtcl}
              />

              <SliderNumberInput
                id="cg-tool-basic"
                label="Unexhausted Basic Exemption (optional)"
                hint="Only if your normal salary/other income is below ₹4L (New) or ₹2.5L (Old)."
                value={unexhaustedBasic}
                max={400_000}
                step={10_000}
                onChange={setUnexhaustedBasic}
              />

              <ToggleChipGroup
                question="Did you file ITR on or before the due date (Sec 263)?"
                hint="Timely filing is mandatory to carry forward unused losses for 8 years."
                value={timelyFiled ? "yes" : "no"}
                onChange={(v) => setTimelyFiled(v === "yes")}
                options={[
                  { value: "yes", label: "Yes, filed on time" },
                  { value: "no", label: "No, belated return" },
                ]}
              />
            </div>
          )}
        </WizardShell>
      </div>

      <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 tabular-nums shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <TrendingUp className="w-4 h-4" />
            <span>Net Equity Capital Gains Tax (incl. 4% cess)</span>
          </div>
          <p className="text-3xl sm:text-4xl font-bold">
            {formatInr(taxWithCess)}
          </p>
          <p className="text-xs text-slate-300">
            STCG tax (20%): {formatInr(cgTax.stcgTaxInr)} · LTCG tax (12.5% above ₹1.25L):{" "}
            {formatInr(cgTax.ltcgTaxInr)}
          </p>
          <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.max(4, 100 - taxSharePct)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Effective tax on gross gains: {taxSharePct}%
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5 text-xs tabular-nums shadow-xs">
          <p className="font-bold uppercase tracking-wider text-slate-500">
            Set-Off &amp; 8-Year Carry-Forward Breakdown
          </p>
          <div className="space-y-2">
            <p className="flex justify-between">
              <span className="text-slate-600">Net taxable STCG after loss set-off:</span>
              <strong className="text-slate-900">{formatInr(lossResult.netTaxableStcgInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-600">Net taxable LTCG before ₹1.25L exemption:</span>
              <strong className="text-slate-900">{formatInr(lossResult.netTaxableLtcgInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-600">Sec 198(2) ₹1,25,000 LTCG exemption used:</span>
              <strong className="text-emerald-700">{formatInr(cgTax.ltcgExemptInr)}</strong>
            </p>
            <p className="flex justify-between pt-2 border-t border-slate-100">
              <span className="text-slate-600">Carry-forward STCL (8 tax years):</span>
              <strong className="text-emerald-700">{formatInr(lossResult.carryForwardStclInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-600">Carry-forward LTCL (8 tax years):</span>
              <strong className="text-emerald-700">{formatInr(lossResult.carryForwardLtclInr)}</strong>
            </p>
            {lossResult.forfeitedLossInr > 0 && (
              <p className="text-rose-600 font-semibold">
                Carry-forward forfeited (belated ITR): {formatInr(lossResult.forfeitedLossInr)}
              </p>
            )}
          </div>
          <p className="text-[11px] text-slate-500 pt-1">{lossResult.explanation}</p>
        </div>
      </div>
    </div>
  );
}
