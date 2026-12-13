"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Globe2, Home, Scale, TrendingDown } from "lucide-react";
import {
  PUBLIC_TDS_RATES_2026,
  computeAdvanceTaxSchedule,
  computeCapitalLossSetOff,
  computeSec80GGDeduction,
  computeTaxInterestAndFees,
  determineResidencyStatusSec6,
} from "@tax-engine/core";
import { formatInr } from "@/lib/format";

export function PublicCalculatorsStrip({
  estimatedNewTaxInr,
}: {
  estimatedNewTaxInr: number;
}) {
  // 1. Section 134 / 80GG Rent Without HRA
  const [ggIncome, setGgIncome] = useState(900_000);
  const [ggRent, setGgRent] = useState(240_000);
  const [ggReceivesHra, setGgReceivesHra] = useState(false);
  const [ggOwnsHome, setGgOwnsHome] = useState(false);

  const ggResult = useMemo(
    () =>
      computeSec80GGDeduction({
        totalIncomeBefore80GGInr: ggIncome,
        annualRentPaidInr: ggRent,
        receivesHra: ggReceivesHra,
        ownsHomeAtWorkLocationOrSelfOccupied: ggOwnsHome,
      }),
    [ggIncome, ggRent, ggReceivesHra, ggOwnsHome]
  );

  // 2. Section 6 Residency Status Checker
  const [daysCur, setDaysCur] = useState(145);
  const [days4Y, setDays4Y] = useState(410);
  const [days7Y, setDays7Y] = useState(650);
  const [nr9Of10, setNr9Of10] = useState(true);
  const [visitingPio, setVisitingPio] = useState(true);
  const [incOver15L, setIncOver15L] = useState(true);

  const resResult = useMemo(
    () =>
      determineResidencyStatusSec6({
        daysInIndiaCurrentYear: daysCur,
        daysInIndiaPrior4Years: days4Y,
        daysInIndiaPrior7Years: days7Y,
        nonResidentIn9Of10PriorYears: nr9Of10,
        isIndianCitizen: true,
        leavingForAbroadEmploymentOrShipCrew: false,
        visitingCitizenOrPio: visitingPio,
        indianSourceIncomeExceeds15L: incOver15L,
        notTaxResidentInAnyOtherCountry: false,
      }),
    [daysCur, days4Y, days7Y, nr9Of10, visitingPio, incOver15L]
  );

  // 3. Advance Tax Quarterly Splitter (tracks main comparator estimate unless user overrides)
  const [advTaxOverride, setAdvTaxOverride] = useState<number | null>(null);
  const advTaxEst = advTaxOverride ?? (estimatedNewTaxInr || 120_000);
  const [advTds, setAdvTds] = useState(20_000);
  const [advPresumptive, setAdvPresumptive] = useState(false);
  const [advSeniorNoBiz, setAdvSeniorNoBiz] = useState(false);
  const [showInterestCheck, setShowInterestCheck] = useState(false);
  const [interestTotalIncome, setInterestTotalIncome] = useState(1_500_000);
  const [paidQ1, setPaidQ1] = useState(0);
  const [paidQ2, setPaidQ2] = useState(0);
  const [paidQ3, setPaidQ3] = useState(0);
  const [paidQ4, setPaidQ4] = useState(0);
  const [paid31Mar, setPaid31Mar] = useState(0);
  const [paidByDueDate, setPaidByDueDate] = useState(0);
  const [monthsAprToPay, setMonthsAprToPay] = useState(4);
  const [monthsLate, setMonthsLate] = useState(0);

  const advResult = useMemo(
    () =>
      computeAdvanceTaxSchedule({
        estimatedAnnualTaxInr: advTaxEst,
        expectedTdsTcsInr: advTds,
        isPresumptive44ADOr44ADA: advPresumptive,
        isResidentSenior60PlusWithNoBusiness: advSeniorNoBiz,
      }),
    [advTaxEst, advTds, advPresumptive, advSeniorNoBiz]
  );

  // 4. Capital Loss Set-Off & 8-Yr Carry-Forward
  const [lossStcg, setLossStcg] = useState(150_000);
  const [lossLtcg, setLossLtcg] = useState(200_000);
  const [lossStcl, setLossStcl] = useState(120_000);
  const [lossLtcl, setLossLtcl] = useState(180_000);
  const [lossTimely, setLossTimely] = useState(true);

  const lossResult = useMemo(
    () =>
      computeCapitalLossSetOff({
        stcgInr: lossStcg,
        ltcgInr: lossLtcg,
        stclCurrentAndBroughtForwardInr: lossStcl,
        ltclCurrentAndBroughtForwardInr: lossLtcl,
        filedOnOrBeforeDueDate263: lossTimely,
      }),
    [lossStcg, lossLtcg, lossStcl, lossLtcl, lossTimely]
  );

  const interestResult = useMemo(
    () =>
      computeTaxInterestAndFees({
        assessedTaxInr: advTaxEst,
        tdsTcsInr: advTds,
        paidByQ1Inr: paidQ1,
        paidByQ2Inr: paidQ2,
        paidByQ3Inr: paidQ3,
        paidByQ4Inr: paidQ4,
        paidBy31MarInr: Math.max(paidQ4, paid31Mar),
        paidByDueDateInr: Math.max(paidQ4, paid31Mar, paidByDueDate),
        totalIncomeInr: interestTotalIncome,
        isPresumptive44ADOr44ADA: advPresumptive,
        isResidentSenior60PlusWithNoBusiness: advSeniorNoBiz,
        monthsFromAprilToPayment: monthsAprToPay,
        monthsPastDueDate: monthsLate,
      }),
    [
      advTaxEst,
      advTds,
      paidQ1,
      paidQ2,
      paidQ3,
      paidQ4,
      paid31Mar,
      paidByDueDate,
      interestTotalIncome,
      advPresumptive,
      advSeniorNoBiz,
      monthsAprToPay,
      monthsLate,
    ]
  );

  return (
    <section className="no-print pt-6 border-t border-[#e4dccf] space-y-4">
      <div>
        <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
          Everyday Decision Tools (80GG, NRI/RNOR Status & Advance Tax)
        </h2>
        <p className="text-xs text-[#57534e] mt-0.5">
          Check non-HRA rent deductions (Sec 134), Section 6 residency tier, and exact quarterly advance tax instalments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 80GG Rent Without HRA */}
        <div
          id="sec80gg-calc"
          className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between space-y-3"
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#a83226]">
              <Home className="w-3.5 h-3.5" />
              <span>Section 134 / 80GG (Old Regime)</span>
            </div>
            <h3 className="font-medium text-base text-[#1c1917]">
              Rent Deduction Without HRA
            </h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label htmlFor="gg-inc">
                <span className="block font-medium text-[#1c1917] mb-1">Total income (₹)</span>
                <input
                  id="gg-inc"
                  type="number"
                  min={0}
                  step={25000}
                  value={ggIncome || ""}
                  onChange={(e) => setGgIncome(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
              <label htmlFor="gg-rent">
                <span className="block font-medium text-[#1c1917] mb-1">Annual rent (₹)</span>
                <input
                  id="gg-rent"
                  type="number"
                  min={0}
                  step={6000}
                  value={ggRent || ""}
                  onChange={(e) => setGgRent(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
            </div>
            <div className="space-y-1 text-xs text-[#57534e]">
              <label htmlFor="gg-has-hra" className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  id="gg-has-hra"
                  name="ggReceivesHra"
                  type="checkbox"
                  checked={ggReceivesHra}
                  onChange={(e) => setGgReceivesHra(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Receiving HRA in salary</span>
              </label>
              <label htmlFor="gg-owns-home" className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  id="gg-owns-home"
                  name="ggOwnsHome"
                  type="checkbox"
                  checked={ggOwnsHome}
                  onChange={(e) => setGgOwnsHome(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Own house at work city / claim self-occupied NAV</span>
              </label>
            </div>
          </div>

          <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs space-y-1 tabular-nums">
            {ggResult.disqualifiedReason ? (
              <p className="text-[#a83226] leading-relaxed">{ggResult.disqualifiedReason}</p>
            ) : (
              <p className="flex justify-between">
                <span className="text-[#57534e]">Allowed Sec 134 / 80GG:</span>
                <strong className="text-[#166534]">{formatInr(ggResult.deductibleInr)}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Section 6 Residency Status Checker */}
        <div
          id="residency-sec6"
          className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between space-y-3"
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#a83226]">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Section 6 Residency Checker</span>
            </div>
            <h3 className="font-medium text-base text-[#1c1917]">
              ROR vs. RNOR vs. NRI Status
            </h3>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <label htmlFor="res-cur">
                <span className="block font-medium text-[#1c1917] mb-1">Days 26–27</span>
                <input
                  id="res-cur"
                  type="number"
                  min={0}
                  max={366}
                  value={daysCur}
                  onChange={(e) => setDaysCur(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
              <label htmlFor="res-4y">
                <span className="block font-medium text-[#1c1917] mb-1">Prior 4 yrs</span>
                <input
                  id="res-4y"
                  type="number"
                  min={0}
                  max={1461}
                  value={days4Y}
                  onChange={(e) => setDays4Y(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
              <label htmlFor="res-7y">
                <span className="block font-medium text-[#1c1917] mb-1">Prior 7 yrs</span>
                <input
                  id="res-7y"
                  type="number"
                  min={0}
                  max={2557}
                  value={days7Y}
                  onChange={(e) => setDays7Y(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
            </div>
            <div className="space-y-1 text-xs text-[#57534e]">
              <label className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={visitingPio}
                  onChange={(e) => setVisitingPio(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Visiting NRI / PIO based abroad</span>
              </label>
              <label className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incOver15L}
                  onChange={(e) => setIncOver15L(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Indian-sourced income &gt; ₹15 lakh</span>
              </label>
              <label className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={nr9Of10}
                  onChange={(e) => setNr9Of10(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Non-Resident in 9 of last 10 years</span>
              </label>
            </div>
          </div>

          <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs space-y-1">
            <p className="font-semibold text-[#141413]">
              Result: <span className="text-[#166534]">{resResult.status}</span> — {resResult.title}
            </p>
            <p className="text-[#57534e] leading-relaxed">{resResult.taxScopeSummary}</p>
          </div>
        </div>

        {/* Advance Tax Quarterly Instalment Splitter */}
        <div
          id="advance-tax-calc"
          className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between space-y-3"
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#a83226]">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Sections 403–408 Advance Tax</span>
            </div>
            <h3 className="font-medium text-base text-[#1c1917]">
              Quarterly Advance Tax Schedule
            </h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label htmlFor="adv-est">
                <span className="block font-medium text-[#1c1917] mb-1">Est. total tax (₹)</span>
                <input
                  id="adv-est"
                  type="number"
                  min={0}
                  step={1}
                  value={advTaxEst || ""}
                  onChange={(e) => setAdvTaxOverride(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
              <label htmlFor="adv-tds">
                <span className="block font-medium text-[#1c1917] mb-1">Expected TDS/TCS</span>
                <input
                  id="adv-tds"
                  type="number"
                  min={0}
                  step={1}
                  value={advTds || ""}
                  onChange={(e) => setAdvTds(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
            </div>
            <div className="space-y-1 text-xs text-[#57534e]">
              <label htmlFor="adv-presumptive" className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  id="adv-presumptive"
                  name="advPresumptive"
                  type="checkbox"
                  checked={advPresumptive}
                  onChange={(e) => setAdvPresumptive(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>44AD / 44ADA presumptive filer (100% due 15 Mar)</span>
              </label>
              <label htmlFor="adv-senior-no-biz" className="min-h-[36px] flex items-center gap-2 py-1 cursor-pointer">
                <input
                  id="adv-senior-no-biz"
                  name="advSeniorNoBiz"
                  type="checkbox"
                  checked={advSeniorNoBiz}
                  onChange={(e) => setAdvSeniorNoBiz(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Resident senior 60+ with NO business income (Sec 403(3))</span>
              </label>
            </div>
          </div>

          <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs space-y-1 tabular-nums">
            {advResult.isExempt ? (
              <p className="text-[#166534] leading-relaxed">{advResult.exemptReason}</p>
            ) : (
              <div className="space-y-1">
                {advResult.instalments.map((inst) => (
                  <p key={inst.dueDate} className="flex justify-between">
                    <span className="text-[#57534e]">
                      {inst.dueDate} ({inst.cumulativePct}%):
                    </span>
                    <strong>{formatInr(inst.incrementalAmountInr)}</strong>
                  </p>
                ))}
              </div>
            )}

            <div className="pt-2 mt-2 border-t border-[#e4dccf]">
              <button
                type="button"
                onClick={() => setShowInterestCheck((v) => !v)}
                className="text-left inline-flex items-center gap-1 text-[11px] font-semibold text-[#a83226] hover:underline cursor-pointer"
              >
                <span>
                  {showInterestCheck
                    ? "Hide 234A / 234B / 234C interest"
                    : "Missed an advance tax date? Check 234B / 234C →"}
                </span>
              </button>

              {showInterestCheck && (
                <div className="mt-2.5 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <label htmlFor="int-q1" className="block">
                      <span className="block text-[10px] text-[#57534e]">Paid by 15 Jun</span>
                      <input
                        id="int-q1"
                        type="number"
                        min={0}
                        step={5000}
                        value={paidQ1 || ""}
                        placeholder="0"
                        onChange={(e) => setPaidQ1(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-q2" className="block">
                      <span className="block text-[10px] text-[#57534e]">Paid by 15 Sep (cum.)</span>
                      <input
                        id="int-q2"
                        type="number"
                        min={0}
                        step={5000}
                        value={paidQ2 || ""}
                        placeholder="0"
                        onChange={(e) => setPaidQ2(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-q3" className="block">
                      <span className="block text-[10px] text-[#57534e]">Paid by 15 Dec (cum.)</span>
                      <input
                        id="int-q3"
                        type="number"
                        min={0}
                        step={5000}
                        value={paidQ3 || ""}
                        placeholder="0"
                        onChange={(e) => setPaidQ3(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-q4" className="block">
                      <span className="block text-[10px] text-[#57534e]">Paid by 15 Mar (cum.)</span>
                      <input
                        id="int-q4"
                        type="number"
                        min={0}
                        step={5000}
                        value={paidQ4 || ""}
                        placeholder="0"
                        onChange={(e) => setPaidQ4(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-mar31" className="block">
                      <span className="block text-[10px] text-[#57534e]">Paid by 31 Mar (234B)</span>
                      <input
                        id="int-mar31"
                        type="number"
                        min={0}
                        step={5000}
                        value={paid31Mar || ""}
                        placeholder="0"
                        onChange={(e) => setPaid31Mar(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-due-paid" className="block">
                      <span className="block text-[10px] text-[#57534e]">Paid by due date (234A)</span>
                      <input
                        id="int-due-paid"
                        type="number"
                        min={0}
                        step={5000}
                        value={paidByDueDate || ""}
                        placeholder="0"
                        onChange={(e) => setPaidByDueDate(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-tot-inc" className="block">
                      <span className="block text-[10px] text-[#57534e]">Total income (234F slab)</span>
                      <input
                        id="int-tot-inc"
                        type="number"
                        min={0}
                        step={50000}
                        value={interestTotalIncome || ""}
                        placeholder="1500000"
                        onChange={(e) => setInterestTotalIncome(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                    <label htmlFor="int-apr-months" className="block">
                      <span className="block text-[10px] text-[#57534e]">Months Apr 1→pay (234B)</span>
                      <input
                        id="int-apr-months"
                        type="number"
                        min={0}
                        max={24}
                        value={monthsAprToPay || ""}
                        placeholder="4"
                        onChange={(e) => setMonthsAprToPay(Number(e.target.value) || 0)}
                        className="w-full px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                      />
                    </label>
                  </div>
                  <label htmlFor="int-late" className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#57534e]">Months filed past due date (234A/F):</span>
                    <input
                      id="int-late"
                      type="number"
                      min={0}
                      max={24}
                      value={monthsLate || ""}
                      placeholder="0"
                      onChange={(e) => setMonthsLate(Number(e.target.value) || 0)}
                      className="w-16 px-2 py-1 rounded border border-[#e4dccf] bg-white tabular-nums"
                    />
                  </label>
                  <div className="pt-1.5 border-t border-[#e4dccf] space-y-0.5 text-[11px]">
                    <p className="flex justify-between">
                      <span className="text-[#57534e]">Sec 425 / 234C (deferment):</span>
                      <strong>{formatInr(interestResult.interest234CInr)}</strong>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-[#57534e]">Sec 424 / 234B (&lt;90% by Mar 31):</span>
                      <strong>{formatInr(interestResult.interest234BInr)}</strong>
                    </p>
                    {(interestResult.interest234AInr > 0 || interestResult.lateFee234FInr > 0) && (
                      <p className="flex justify-between">
                        <span className="text-[#57534e]">Sec 423/428 (234A + 234F):</span>
                        <strong>{formatInr(interestResult.interest234AInr + interestResult.lateFee234FInr)}</strong>
                      </p>
                    )}
                    <p className="flex justify-between text-[#a83226] pt-0.5">
                      <span className="font-semibold">Total estimated interest &amp; fee:</span>
                      <strong>{formatInr(interestResult.totalInterestAndFeeInr)}</strong>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Capital Loss Set-Off + Quick TDS Rate Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
        <div
          id="capital-loss-calc"
          className="bg-white border border-[#e3ddd3] rounded-lg p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Capital Loss Set-Off &amp; 8-Yr Carry-Forward (Sec 109–112)</span>
          </div>
          <p className="text-xs text-[#57534e]">
            STCL sets off against STCG and LTCG; LTCL sets off strictly against LTCG. Unabsorbed loss carries forward 8 years only on timely ITR.
          </p>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label htmlFor="loss-stcg" className="block">
              <span className="font-medium text-[#141413]">Realized STCG</span>
              <input
                id="loss-stcg"
                type="number"
                min={0}
                step={5000}
                value={lossStcg || ""}
                placeholder="0"
                onChange={(e) => setLossStcg(Number(e.target.value) || 0)}
                className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#e3ddd3] bg-[#f7f6f2] tabular-nums"
              />
            </label>
            <label htmlFor="loss-ltcg" className="block">
              <span className="font-medium text-[#141413]">Realized LTCG</span>
              <input
                id="loss-ltcg"
                type="number"
                min={0}
                step={5000}
                value={lossLtcg || ""}
                placeholder="0"
                onChange={(e) => setLossLtcg(Number(e.target.value) || 0)}
                className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#e3ddd3] bg-[#f7f6f2] tabular-nums"
              />
            </label>
            <label htmlFor="loss-stcl" className="block">
              <span className="font-medium text-[#141413]">STCL (current / B/F)</span>
              <input
                id="loss-stcl"
                type="number"
                min={0}
                step={5000}
                value={lossStcl || ""}
                placeholder="0"
                onChange={(e) => setLossStcl(Number(e.target.value) || 0)}
                className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#e3ddd3] bg-[#f7f6f2] tabular-nums"
              />
            </label>
            <label htmlFor="loss-ltcl" className="block">
              <span className="font-medium text-[#141413]">LTCL (current / B/F)</span>
              <input
                id="loss-ltcl"
                type="number"
                min={0}
                step={5000}
                value={lossLtcl || ""}
                placeholder="0"
                onChange={(e) => setLossLtcl(Number(e.target.value) || 0)}
                className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#e3ddd3] bg-[#f7f6f2] tabular-nums"
              />
            </label>
          </div>

          <label htmlFor="loss-timely" className="flex items-center gap-2 text-xs text-[#141413] cursor-pointer">
            <input
              id="loss-timely"
              type="checkbox"
              checked={lossTimely}
              onChange={(e) => setLossTimely(e.target.checked)}
              className="rounded accent-[#141413]"
            />
            <span>Filed ITR on or before Sec 263(1) due date</span>
          </label>

          <div className="bg-[#f7f6f2] border border-[#e3ddd3] rounded p-3 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#57534e]">Net taxable STCG / LTCG:</span>
              <strong className="text-[#141413]">
                {formatInr(lossResult.netTaxableStcgInr)} / {formatInr(lossResult.netTaxableLtcgInr)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534e]">Carry-forward STCL / LTCL (8 yrs):</span>
              <strong className="text-[#166534]">
                {formatInr(lossResult.carryForwardStclInr)} / {formatInr(lossResult.carryForwardLtclInr)}
              </strong>
            </div>
            {lossResult.forfeitedLossInr > 0 && (
              <p className="text-[11px] text-[#c23b22]">
                Forfeited carry-forward due to belated return: {formatInr(lossResult.forfeitedLossInr)}
              </p>
            )}
            <p className="text-[11px] text-[#57534e]">{lossResult.explanation}</p>
          </div>
        </div>

        <div
          id="tds-rates-calc"
          className="bg-white border border-[#e3ddd3] rounded-lg p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
            <Scale className="w-3.5 h-3.5" />
            <span>Quick TDS Rate Card (Sec 393 / 194-Series)</span>
          </div>
          <p className="text-xs text-[#57534e]">
            FY 2026–27 resident TDS rates and annual/monthly thresholds under Section 393 (Income-tax Act, 2025).
          </p>
          <div className="overflow-x-auto border border-[#efece4] rounded-md">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#f7f6f2] text-[#57534e] border-b border-[#efece4]">
                <tr>
                  <th className="px-2.5 py-2 font-semibold">Payment (1961 Ref)</th>
                  <th className="px-2.5 py-2 font-semibold">Rate</th>
                  <th className="px-2.5 py-2 font-semibold">Threshold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efece4]">
                {PUBLIC_TDS_RATES_2026.map((row) => (
                  <tr key={row.legacy1961}>
                    <td className="px-2.5 py-2 text-[#141413]">
                      <span className="font-medium">{row.nature}</span>{" "}
                      <span className="text-[#78716c]">({row.legacy1961})</span>
                    </td>
                    <td className="px-2.5 py-2 font-semibold text-[#c23b22] whitespace-nowrap">
                      {row.rateLabel}
                    </td>
                    <td className="px-2.5 py-2 text-[#57534e]">
                      {row.thresholdInrLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
