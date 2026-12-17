"use client";

import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  compareRegimes,
  computeAdvanceTaxSchedule,
  computeTaxInterestAndFees,
} from "@tax-engine/core";
import { formatInr, useStoredProfile } from "@/lib/storage";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";
import { WizardShell } from "@/components/ui/WizardShell";

export function AdvanceTaxCalculator() {
  const profile = useStoredProfile();
  const profileTax = useMemo(
    () => compareRegimes(profile).newRegime.totalTaxPayableInr,
    [profile]
  );

  const [step, setStep] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const [estOverride, setEstOverride] = useState<number | null>(null);
  const estAnnualTax = estOverride ?? (profileTax || 180_000);
  const [tdsTcs, setTdsTcs] = useState(profile.tdsAndAdvanceTaxPaidInr || 30_000);
  const [isPresumptive, setIsPresumptive] = useState(
    profile.presumptive44ADAGrossReceiptsInr > 0 ||
      profile.presumptive44ADDigitalTurnoverInr > 0 ||
      profile.presumptive44ADCashTurnoverInr > 0
  );
  const [isSeniorNoBiz, setIsSeniorNoBiz] = useState(false);

  // Optional Interest & Late Fee Check
  const [totalIncomeFor234F, setTotalIncomeFor234F] = useState(1_500_000);
  const [paidQ1, setPaidQ1] = useState(0);
  const [paidQ2, setPaidQ2] = useState(0);
  const [paidQ3, setPaidQ3] = useState(0);
  const [paidQ4, setPaidQ4] = useState(0);
  const [paid31Mar, setPaid31Mar] = useState(0);
  const [paidDueDate, setPaidDueDate] = useState(0);
  const [monthsAprToPay, setMonthsAprToPay] = useState(4);
  const [monthsLate, setMonthsLate] = useState(0);

  const schedule = useMemo(
    () =>
      computeAdvanceTaxSchedule({
        estimatedAnnualTaxInr: estAnnualTax,
        expectedTdsTcsInr: tdsTcs,
        isPresumptive44ADOr44ADA: isPresumptive,
        isResidentSenior60PlusWithNoBusiness: isSeniorNoBiz,
      }),
    [estAnnualTax, tdsTcs, isPresumptive, isSeniorNoBiz]
  );

  const interest = useMemo(
    () =>
      computeTaxInterestAndFees({
        assessedTaxInr: estAnnualTax,
        tdsTcsInr: tdsTcs,
        paidByQ1Inr: paidQ1,
        paidByQ2Inr: paidQ2,
        paidByQ3Inr: paidQ3,
        paidByQ4Inr: paidQ4,
        paidBy31MarInr: Math.max(paidQ4, paid31Mar),
        paidByDueDateInr: Math.max(paidQ4, paid31Mar, paidDueDate),
        totalIncomeInr: totalIncomeFor234F,
        isPresumptive44ADOr44ADA: isPresumptive,
        isResidentSenior60PlusWithNoBusiness: isSeniorNoBiz,
        monthsFromAprilToPayment: monthsAprToPay,
        monthsPastDueDate: monthsLate,
      }),
    [
      estAnnualTax,
      tdsTcs,
      paidQ1,
      paidQ2,
      paidQ3,
      paidQ4,
      paid31Mar,
      paidDueDate,
      totalIncomeFor234F,
      isPresumptive,
      isSeniorNoBiz,
      monthsAprToPay,
      monthsLate,
    ]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <WizardShell
          step={step}
          totalSteps={2}
          stepLabels={["Tax Estimate", "Interest Check"]}
          onStepChange={setStep}
          showAll={showAll}
          onToggleShowAll={() => setShowAll((v) => !v)}
          onBack={() => setStep(1)}
          onNext={() => setStep(2)}
          nextLabel="Next: Check Late Interest"
        >
          {(showAll || step === 1) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                1. Your estimated annual tax &amp; exemptions
              </h2>

              <SliderNumberInput
                id="tool-adv-est"
                label="Estimated Total Annual Tax"
                hint="Auto-filled from your Regime Check if available."
                value={estAnnualTax}
                max={1_500_000}
                step={10_000}
                onChange={(v) => setEstOverride(v)}
              />

              <SliderNumberInput
                id="tool-adv-tds"
                label="Expected TDS / TCS Deducted"
                glossaryKey="TDS"
                value={tdsTcs}
                max={1_000_000}
                step={5_000}
                onChange={setTdsTcs}
              />

              <ToggleChipGroup
                question="Do you file under Presumptive 44AD / 44ADA?"
                hint="Freelancers & small businesses under Sec 58 pay 100% in a single March 15 instalment."
                value={isPresumptive ? "yes" : "no"}
                onChange={(v) => setIsPresumptive(v === "yes")}
                options={[
                  { value: "no", label: "No (4 quarterly dates)" },
                  { value: "yes", label: "Yes (15 March only)" },
                ]}
              />

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSeniorNoBiz}
                  onChange={(e) => setIsSeniorNoBiz(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-600"
                />
                <span>Resident Senior Citizen (60+) with NO business income (100% exempt)</span>
              </label>
            </div>
          )}

          {(showAll || step === 2) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                2. Interest &amp; late fee check (Sec 423–428 / 234A–C)
              </h2>
              <p className="text-xs text-slate-500">
                Enter cumulative advance tax already paid by each deadline to see if any interest applies.
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { id: "tool-q1", label: "Paid by 15 Jun", val: paidQ1, set: setPaidQ1 },
                  { id: "tool-q2", label: "Paid by 15 Sep", val: paidQ2, set: setPaidQ2 },
                  { id: "tool-q3", label: "Paid by 15 Dec", val: paidQ3, set: setPaidQ3 },
                  { id: "tool-q4", label: "Paid by 15 Mar", val: paidQ4, set: setPaidQ4 },
                  { id: "tool-mar31", label: "Paid by 31 Mar (234B)", val: paid31Mar, set: setPaid31Mar },
                  { id: "tool-duedate", label: "Paid by due date (234A)", val: paidDueDate, set: setPaidDueDate },
                ].map((f) => (
                  <label key={f.id} htmlFor={f.id} className="block">
                    <span className="font-medium text-slate-700 block mb-1">{f.label}</span>
                    <input
                      id={f.id}
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      value={f.val || ""}
                      placeholder="0"
                      onChange={(e) => f.set(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 tabular-nums"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                <label htmlFor="tool-234f-inc">
                  <span className="font-medium text-slate-700 block mb-1">Total income (234F)</span>
                  <input
                    id="tool-234f-inc"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={totalIncomeFor234F || ""}
                    onChange={(e) => setTotalIncomeFor234F(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 tabular-nums"
                  />
                </label>
                <label htmlFor="tool-apr-mos">
                  <span className="font-medium text-slate-700 block mb-1">Months Apr→Pay (234B)</span>
                  <input
                    id="tool-apr-mos"
                    type="number"
                    min={0}
                    max={24}
                    value={monthsAprToPay || ""}
                    onChange={(e) => setMonthsAprToPay(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 tabular-nums"
                  />
                </label>
                <label htmlFor="tool-late-mos">
                  <span className="font-medium text-slate-700 block mb-1">Months late (234A)</span>
                  <input
                    id="tool-late-mos"
                    type="number"
                    min={0}
                    max={24}
                    value={monthsLate || ""}
                    placeholder="0"
                    onChange={(e) => setMonthsLate(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 tabular-nums"
                  />
                </label>
              </div>
            </div>
          )}
        </WizardShell>
      </div>

      <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Net Advance Tax Verdict</span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums">
            {!schedule.isExempt
              ? `${formatInr(schedule.netAdvanceTaxPayableInr)} due across instalments`
              : "₹0 Advance Tax Required"}
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            {schedule.exemptReason ??
              "Pay by each statutory cumulative date via e-Pay Tax (Challan 280) to avoid Sec 424 / 425 monthly interest."}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-bold text-slate-900">
            FY 2026–27 Advance Tax Instalment Schedule (Sec 408)
          </div>
          {schedule.instalments.length === 0 ? (
            <p className="p-4 text-xs text-slate-500">
              No quarterly advance tax instalments needed under current inputs.
            </p>
          ) : (
            <table className="w-full text-xs tabular-nums">
              <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-2 text-left">Due Date</th>
                  <th className="px-4 py-2 text-right">Cumulative</th>
                  <th className="px-4 py-2 text-right">Instalment Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedule.instalments.map((inst) => (
                  <tr key={inst.dueDate}>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">{inst.dueDate}</td>
                    <td className="px-4 py-2.5 text-right text-slate-500">
                      {inst.cumulativePct}% ({formatInr(inst.cumulativeAmountInr)})
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-emerald-700">
                      {formatInr(inst.incrementalAmountInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs tabular-nums shadow-xs">
          <p className="font-bold uppercase tracking-wider text-slate-500">
            Interest &amp; Late Fee Summary (Sec 423–428 / 234A–C)
          </p>
          <div className="space-y-1.5 pt-1">
            <p className="flex justify-between">
              <span className="text-slate-600">Sec 425 / 234C quarterly deferment interest:</span>
              <strong className="text-slate-900">{formatInr(interest.interest234CInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-600">Sec 424 / 234B (&lt;90% paid by 31 Mar):</span>
              <strong className="text-slate-900">{formatInr(interest.interest234BInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-600">Sec 423 / 234A late filing interest:</span>
              <strong className="text-slate-900">{formatInr(interest.interest234AInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-600">Sec 428 / 234F belated ITR fee:</span>
              <strong className="text-slate-900">{formatInr(interest.lateFee234FInr)}</strong>
            </p>
            <p className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold text-rose-600">
              <span>Total estimated interest &amp; fees:</span>
              <span>{formatInr(interest.totalInterestAndFeeInr)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
