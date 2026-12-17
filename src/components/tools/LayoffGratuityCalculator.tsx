"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { computeLayoffExitPackage } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";
import { WizardShell } from "@/components/ui/WizardShell";

export function LayoffGratuityCalculator() {
  const [step, setStep] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const [severance, setSeverance] = useState(600_000);
  const [gratuityRec, setGratuityRec] = useState(1_000_000);
  const [leaveRec, setLeaveRec] = useState(500_000);
  const [retrenchRec, setRetrenchRec] = useState(0);
  const [vrsRec, setVrsRec] = useState(0);
  const [epfWithdrawal, setEpfWithdrawal] = useState(450_000);
  const [hasRetrenchOrVrs, setHasRetrenchOrVrs] = useState(false);

  const [monthlyBasicDa, setMonthlyBasicDa] = useState(100_000);
  const [yearsService, setYearsService] = useState(4);
  const [leaveDays, setLeaveDays] = useState(90);
  const [coveredPgAct, setCoveredPgAct] = useState(true);
  const [isWorkman, setIsWorkman] = useState(false);
  const [epf5Plus, setEpf5Plus] = useState(false);
  const [isLayoffContraction, setIsLayoffContraction] = useState(true);

  const result = useMemo(
    () =>
      computeLayoffExitPackage({
        severanceOrExGratiaInr: severance,
        gratuityReceivedInr: gratuityRec,
        coveredUnderGratuityAct: coveredPgAct,
        monthlySalaryBasicPlusDaInr: monthlyBasicDa,
        completedYearsOfService: yearsService,
        leaveEncashmentReceivedInr: leaveRec,
        earnedLeaveDaysUnavailed: leaveDays,
        retrenchmentCompensationInr: retrenchRec,
        isIndustrialDisputesWorkman: isWorkman,
        vrsCompensationInr: vrsRec,
        epfWithdrawalInr: epfWithdrawal,
        epfServiceFiveOrMoreYears: epf5Plus,
        terminatedDueToLayoffOrContraction: isLayoffContraction,
      }),
    [
      severance,
      gratuityRec,
      coveredPgAct,
      monthlyBasicDa,
      yearsService,
      leaveRec,
      leaveDays,
      retrenchRec,
      isWorkman,
      vrsRec,
      epfWithdrawal,
      epf5Plus,
      isLayoffContraction,
    ]
  );

  const totalPackage = Math.max(
    1,
    result.totalExemptExitInr + result.totalTaxableExitInr
  );
  const exemptPct = Math.round((result.totalExemptExitInr / totalPackage) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <WizardShell
          step={step}
          totalSteps={2}
          stepLabels={["Service & Context", "Exit Payouts"]}
          onStepChange={setStep}
          showAll={showAll}
          onToggleShowAll={() => setShowAll((v) => !v)}
          onBack={() => setStep(1)}
          onNext={() => setStep(2)}
          nextLabel="Next: Exit Payouts"
        >
          {(showAll || step === 1) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                1. Your salary &amp; exit context
              </h2>

              <SliderNumberInput
                id="exit-basic"
                label="Monthly Basic + DA"
                hint="Used to calculate your Gratuity & Leave Encashment limits."
                value={monthlyBasicDa}
                max={400_000}
                step={5_000}
                onChange={setMonthlyBasicDa}
              />

              <SliderNumberInput
                id="exit-years"
                label="Completed Years of Service"
                unit="years"
                value={yearsService}
                max={35}
                step={1}
                onChange={(v) => {
                  setYearsService(v);
                  if (v >= 5) setEpf5Plus(true);
                }}
              />

              <ToggleChipGroup
                question="Was this an involuntary layoff or team downsizing?"
                hint="Involuntary layoffs protect <5-year EPF withdrawals from tax under Schedule XI."
                value={isLayoffContraction ? "yes" : "no"}
                onChange={(v) => setIsLayoffContraction(v === "yes")}
                options={[
                  { value: "yes", label: "Yes, layoff / downsizing" },
                  { value: "no", label: "No, voluntary resignation" },
                ]}
              />

              <ToggleChipGroup
                question="Covered under Payment of Gratuity Act?"
                hint="Applies to most companies with 10+ employees (15/26 formula)."
                value={coveredPgAct ? "yes" : "no"}
                onChange={(v) => setCoveredPgAct(v === "yes")}
                options={[
                  { value: "yes", label: "Yes (Most private jobs)" },
                  { value: "no", label: "No / Unsure" },
                ]}
              />
            </div>
          )}

          {(showAll || step === 2) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                2. Amounts in your F&amp;F exit package
              </h2>

              <SliderNumberInput
                id="exit-sev"
                label="Severance / Ex-Gratia Pay"
                hint="Taxed at slab rates; Sec 157 relief may help spread it."
                value={severance}
                max={3_000_000}
                step={25_000}
                onChange={setSeverance}
              />

              <SliderNumberInput
                id="exit-grat"
                label="Gratuity Received"
                value={gratuityRec}
                max={2_500_000}
                step={25_000}
                onChange={setGratuityRec}
              />

              <SliderNumberInput
                id="exit-leave"
                label="Leave Encashment Received"
                value={leaveRec}
                max={2_500_000}
                step={25_000}
                onChange={setLeaveRec}
              />

              <SliderNumberInput
                id="exit-days"
                label="Unavailed Earned Leave Days"
                unit="days"
                value={leaveDays}
                max={300}
                step={5}
                onChange={setLeaveDays}
              />

              <SliderNumberInput
                id="exit-epf"
                label="EPF Balance Withdrawn"
                value={epfWithdrawal}
                max={3_000_000}
                step={25_000}
                onChange={setEpfWithdrawal}
              />

              <ToggleChipGroup
                question="Any VRS or Industrial Disputes Retrenchment pay?"
                value={showAll || hasRetrenchOrVrs ? "yes" : "no"}
                onChange={(v) => {
                  if (v === "yes") {
                    setHasRetrenchOrVrs(true);
                  } else {
                    setHasRetrenchOrVrs(false);
                    setRetrenchRec(0);
                    setVrsRec(0);
                  }
                }}
                options={[
                  { value: "no", label: "No" },
                  { value: "yes", label: "Yes, add VRS / Retrenchment" },
                ]}
              />

              {(showAll || hasRetrenchOrVrs) && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <SliderNumberInput
                    id="exit-retrench"
                    label="Retrenchment Compensation"
                    value={retrenchRec}
                    max={1_000_000}
                    step={25_000}
                    onChange={setRetrenchRec}
                  />
                  <SliderNumberInput
                    id="exit-vrs"
                    label="VRS Compensation"
                    value={vrsRec}
                    max={1_000_000}
                    step={25_000}
                    onChange={setVrsRec}
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isWorkman}
                      onChange={(e) => setIsWorkman(e.target.checked)}
                      className="w-4 h-4 rounded accent-emerald-600"
                    />
                    <span>Industrial Disputes Act &ldquo;Workman&rdquo; status</span>
                  </label>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={epf5Plus}
                  onChange={(e) => setEpf5Plus(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-600"
                />
                <span>Total continuous EPF service ≥ 5 years (incl. prior jobs)</span>
              </label>
            </div>
          )}
        </WizardShell>
      </div>

      <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-4 tabular-nums shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Exit Package Split (Sec 18–19)</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-400">Tax-free portion</p>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-400 mt-0.5">
                {formatInr(result.totalExemptExitInr)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Taxable exit income</p>
              <p className="text-2xl sm:text-3xl font-bold text-amber-300 mt-0.5">
                {formatInr(result.totalTaxableExitInr)}
              </p>
            </div>
          </div>

          {/* Visual Tax-Free vs Taxable bar */}
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${exemptPct}%` }}
              />
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${100 - exemptPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-300">
              {exemptPct}% of your exit payout is completely tax-exempt
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <table className="w-full text-xs tabular-nums">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 text-left font-semibold">Component</th>
                <th className="px-4 py-2.5 text-right font-semibold">Tax-Free</th>
                <th className="px-4 py-2.5 text-right font-semibold">Taxable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-2.5 font-medium text-slate-800">Gratuity (₹20L cap)</td>
                <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold">{formatInr(result.exemptGratuityInr)}</td>
                <td className="px-4 py-2.5 text-right text-slate-700">{formatInr(result.taxableGratuityInr)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-slate-800">Leave Encashment (₹25L)</td>
                <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold">{formatInr(result.exemptLeaveEncashmentInr)}</td>
                <td className="px-4 py-2.5 text-right text-slate-700">{formatInr(result.taxableLeaveEncashmentInr)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-slate-800">Severance / Ex-Gratia</td>
                <td className="px-4 py-2.5 text-right text-slate-400">₹0</td>
                <td className="px-4 py-2.5 text-right text-slate-700">{formatInr(result.taxableSeveranceInr)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-slate-800">EPF Withdrawal</td>
                <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold">
                  {formatInr(Math.max(0, epfWithdrawal - result.epfTaxableBalanceInr))}
                </td>
                <td className="px-4 py-2.5 text-right text-slate-700">{formatInr(result.epfTaxableBalanceInr)}</td>
              </tr>
              {(retrenchRec > 0 || vrsRec > 0) && (
                <tr>
                  <td className="px-4 py-2.5 font-medium text-slate-800">Retrenchment / VRS</td>
                  <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold">
                    {formatInr(result.exemptRetrenchmentInr + result.exemptVrsInr)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-700">
                    {formatInr(result.taxableRetrenchmentInr + result.taxableVrsInr)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {result.alerts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5 text-xs text-amber-900">
            <p className="font-bold inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Statutory Filing Checks
            </p>
            <ul className="list-disc pl-4 space-y-1">
              {result.alerts.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
