"use client";

import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Info } from "lucide-react";
import {
  compareRegimes,
  computeAdvanceTaxSchedule,
  computeTaxInterestAndFees,
} from "@tax-engine/core";
import { formatInr, useStoredProfile } from "@/lib/storage";

export function AdvanceTaxCalculator() {
  const profile = useStoredProfile();
  const profileTax = useMemo(
    () => compareRegimes(profile).newRegime.totalTaxPayableInr,
    [profile]
  );

  const [estOverride, setEstOverride] = useState<number | null>(null);
  const estAnnualTax = estOverride ?? (profileTax || 180_000);
  const [tdsTcs, setTdsTcs] = useState(profile.tdsAndAdvanceTaxPaidInr || 30_000);
  const [isPresumptive, setIsPresumptive] = useState(
    profile.presumptive44ADAGrossReceiptsInr > 0 ||
      profile.presumptive44ADDigitalTurnoverInr > 0 ||
      profile.presumptive44ADCashTurnoverInr > 0
  );
  const [isSeniorNoBiz, setIsSeniorNoBiz] = useState(false);

  // Interest & Late Fee Check (Sec 423-428 / legacy 234A/B/C/F)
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
      <div className="lg:col-span-6 space-y-5">
        <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
            <CalendarClock className="w-4 h-4" />
            <span>1. Liability & Taxpayer Exemption Check</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label htmlFor="tool-adv-est" className="block">
              <span className="font-medium text-[#141413] block mb-1">
                Estimated total tax liability (₹)
              </span>
              <input
                id="tool-adv-est"
                type="number"
                min={0}
                step={1}
                value={estAnnualTax || ""}
                onChange={(e) => setEstOverride(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white tabular-nums"
              />
            </label>

            <label htmlFor="tool-adv-tds" className="block">
              <span className="font-medium text-[#141413] block mb-1">
                Expected TDS / TCS credits (₹)
              </span>
              <input
                id="tool-adv-tds"
                type="number"
                min={0}
                step={1}
                value={tdsTcs || ""}
                onChange={(e) => setTdsTcs(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white tabular-nums"
              />
            </label>
          </div>

          <div className="space-y-2 text-xs text-[#1c1917]">
            <label htmlFor="tool-adv-pres" className="flex items-center gap-2 cursor-pointer">
              <input
                id="tool-adv-pres"
                type="checkbox"
                checked={isPresumptive}
                onChange={(e) => setIsPresumptive(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Sec 58 (44AD/44ADA) presumptive filer — 100% single instalment due 15 Mar</span>
            </label>
            <label htmlFor="tool-adv-sen" className="flex items-center gap-2 cursor-pointer">
              <input
                id="tool-adv-sen"
                type="checkbox"
                checked={isSeniorNoBiz}
                onChange={(e) => setIsSeniorNoBiz(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Resident senior citizen (60+) with NO business/profession income (Sec 403(3))</span>
            </label>
          </div>
        </div>

        <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            <Info className="w-4 h-4 text-[#c23b22]" />
            <span>2. Missed Dates? Check 234A / 234B / 234C Interest &amp; 234F Fee</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <label htmlFor="tool-q1">
              <span className="block text-[11px] text-[#57534e] mb-1">Paid by 15 Jun</span>
              <input
                id="tool-q1"
                type="number"
                min={0}
                step={1}
                value={paidQ1 || ""}
                placeholder="0"
                onChange={(e) => setPaidQ1(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="tool-q2">
              <span className="block text-[11px] text-[#57534e] mb-1">15 Sep (cum.)</span>
              <input
                id="tool-q2"
                type="number"
                min={0}
                step={1}
                value={paidQ2 || ""}
                placeholder="0"
                onChange={(e) => setPaidQ2(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="tool-q3">
              <span className="block text-[11px] text-[#57534e] mb-1">15 Dec (cum.)</span>
              <input
                id="tool-q3"
                type="number"
                min={0}
                step={1}
                value={paidQ3 || ""}
                placeholder="0"
                onChange={(e) => setPaidQ3(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="tool-q4">
              <span className="block text-[11px] text-[#57534e] mb-1">15 Mar (cum.)</span>
              <input
                id="tool-q4"
                type="number"
                min={0}
                step={1}
                value={paidQ4 || ""}
                placeholder="0"
                onChange={(e) => setPaidQ4(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label htmlFor="tool-mar31">
              <span className="block text-[11px] text-[#57534e] mb-1">Paid by 31 Mar (234B)</span>
              <input
                id="tool-mar31"
                type="number"
                min={0}
                step={1}
                value={paid31Mar || ""}
                placeholder="0"
                onChange={(e) => setPaid31Mar(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="tool-duedate">
              <span className="block text-[11px] text-[#57534e] mb-1">Paid by due date (234A)</span>
              <input
                id="tool-duedate"
                type="number"
                min={0}
                step={1}
                value={paidDueDate || ""}
                placeholder="0"
                onChange={(e) => setPaidDueDate(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="tool-234f-inc">
              <span className="block text-[11px] text-[#57534e] mb-1">Total income (234F check)</span>
              <input
                id="tool-234f-inc"
                type="number"
                min={0}
                step={10000}
                value={totalIncomeFor234F || ""}
                onChange={(e) => setTotalIncomeFor234F(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="tool-apr-mos">
              <span className="block text-[11px] text-[#57534e] mb-1">Months Apr 1→pay (234B)</span>
              <input
                id="tool-apr-mos"
                type="number"
                min={0}
                max={24}
                value={monthsAprToPay || ""}
                onChange={(e) => setMonthsAprToPay(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
          </div>

          <label htmlFor="tool-late-mos" className="flex items-center justify-between text-xs">
            <span className="text-[#57534e]">Months filed past Sec 263(1) due date (234A / 234F):</span>
            <input
              id="tool-late-mos"
              type="number"
              min={0}
              max={24}
              value={monthsLate || ""}
              placeholder="0"
              onChange={(e) => setMonthsLate(Number(e.target.value) || 0)}
              className="w-20 px-2.5 py-1 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[#141413] text-white rounded-lg p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#fde68a]">
            <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
            <span>Net Advance Tax Verdict</span>
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-medium tabular-nums">
            {!schedule.isExempt
              ? `${formatInr(schedule.netAdvanceTaxPayableInr)} due across instalments`
              : "₹0 Advance Tax Required"}
          </p>
          <p className="text-xs text-white/80 leading-relaxed">
            {schedule.exemptReason ??
              "Pay by each statutory cumulative date via e-Pay Tax (Challan 280) to avoid Sec 424 / 425 monthly interest."}
          </p>
        </div>

        <div className="bg-white border border-[#e4dccf] rounded-lg overflow-hidden">
          <div className="bg-[#f3ede2]/70 px-4 py-2.5 border-b border-[#e4dccf] text-xs font-semibold text-[#141413]">
            FY 2026–27 Advance Tax Instalment Schedule (Sec 408)
          </div>
          {schedule.instalments.length === 0 ? (
            <p className="p-4 text-xs text-[#57534e]">
              No quarterly advance tax instalments needed under current inputs.
            </p>
          ) : (
            <table className="w-full text-xs tabular-nums">
              <thead className="bg-[#faf7f2] text-[#57534e] border-b border-[#e4dccf]">
                <tr>
                  <th className="px-4 py-2 text-left">Due Date</th>
                  <th className="px-4 py-2 text-right">Cumulative</th>
                  <th className="px-4 py-2 text-right">Instalment Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ede2]">
                {schedule.instalments.map((inst) => (
                  <tr key={inst.dueDate}>
                    <td className="px-4 py-2.5 font-medium text-[#141413]">{inst.dueDate}</td>
                    <td className="px-4 py-2.5 text-right text-[#57534e]">
                      {inst.cumulativePct}% ({formatInr(inst.cumulativeAmountInr)})
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#141413]">
                      {formatInr(inst.incrementalAmountInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-2 text-xs tabular-nums">
          <p className="font-semibold uppercase tracking-wider text-[#57534e]">
            Interest &amp; Late Fee Summary (Sec 423–428 / 234A–C &amp; 234F)
          </p>
          <div className="space-y-1.5 pt-1">
            <p className="flex justify-between">
              <span className="text-[#57534e]">Sec 425 / 234C quarterly deferment interest:</span>
              <strong>{formatInr(interest.interest234CInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Sec 424 / 234B (&lt;90% paid by 31 Mar):</span>
              <strong>{formatInr(interest.interest234BInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Sec 423 / 234A late filing interest:</span>
              <strong>{formatInr(interest.interest234AInr)}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-[#57534e]">Sec 428 / 234F belated ITR fee:</span>
              <strong>{formatInr(interest.lateFee234FInr)}</strong>
            </p>
            <p className="flex justify-between pt-2 border-t border-[#e4dccf] text-sm font-semibold text-[#c23b22]">
              <span>Total estimated interest &amp; fees:</span>
              <span>{formatInr(interest.totalInterestAndFeeInr)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
