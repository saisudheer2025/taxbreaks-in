"use client";

import { useMemo, useState } from "react";
import { Globe2 } from "lucide-react";
import { determineResidencyStatusSec6 } from "@tax-engine/core";

export function ResidencySec6Calculator() {
  const [daysCur, setDaysCur] = useState(145);
  const [days4Y, setDays4Y] = useState(410);
  const [days7Y, setDays7Y] = useState(650);
  const [visitingPio, setVisitingPio] = useState(true);
  const [incOver15L, setIncOver15L] = useState(true);
  const [nr9Of10, setNr9Of10] = useState(true);
  const [leavingEmployment, setLeavingEmployment] = useState(false);
  const [statelessCitizen, setStatelessCitizen] = useState(false);

  const result = useMemo(
    () =>
      determineResidencyStatusSec6({
        daysInIndiaCurrentYear: daysCur,
        daysInIndiaPrior4Years: days4Y,
        daysInIndiaPrior7Years: days7Y,
        nonResidentIn9Of10PriorYears: nr9Of10,
        isIndianCitizen: true,
        leavingForAbroadEmploymentOrShipCrew: leavingEmployment,
        visitingCitizenOrPio: visitingPio,
        indianSourceIncomeExceeds15L: incOver15L,
        notTaxResidentInAnyOtherCountry: statelessCitizen,
      }),
    [daysCur, days4Y, days7Y, nr9Of10, leavingEmployment, visitingPio, incOver15L, statelessCitizen]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
          <Globe2 className="w-4 h-4" />
          <span>Physical Stay &amp; Threshold Inputs (Section 6)</span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <label htmlFor="res-tool-cur">
            <span className="font-medium text-[#141413] block mb-1">Days FY 26–27</span>
            <input
              id="res-tool-cur"
              type="number"
              min={0}
              max={366}
              value={daysCur || ""}
              onChange={(e) => setDaysCur(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="res-tool-4y">
            <span className="font-medium text-[#141413] block mb-1">Prior 4 yrs</span>
            <input
              id="res-tool-4y"
              type="number"
              min={0}
              max={1461}
              value={days4Y || ""}
              onChange={(e) => setDays4Y(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="res-tool-7y">
            <span className="font-medium text-[#141413] block mb-1">Prior 7 yrs</span>
            <input
              id="res-tool-7y"
              type="number"
              min={0}
              max={2557}
              value={days7Y || ""}
              onChange={(e) => setDays7Y(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
        </div>

        <div className="space-y-2 text-xs text-[#1c1917]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={visitingPio}
              onChange={(e) => setVisitingPio(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Indian citizen / PIO settled abroad visiting India</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={incOver15L}
              onChange={(e) => setIncOver15L(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Indian-sourced income &gt; ₹15,00,000 in Tax Year 2026–27</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={nr9Of10}
              onChange={(e) => setNr9Of10(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Non-Resident in at least 9 of 10 preceding years</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={leavingEmployment}
              onChange={(e) => setLeavingEmployment(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Indian citizen leaving India for employment / ship crew (Sec 6(3))</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={statelessCitizen}
              onChange={(e) => setStatelessCitizen(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Not liable to tax in any other country (Sec 6(7) Deemed Resident test)</span>
          </label>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[#141413] text-white rounded-lg p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#fde68a]">
            Determined Status · {result.matchedClause}
          </p>
          <p className="font-serif-display text-3xl font-medium text-[#4ade80]">
            {result.status} — {result.title}
          </p>
          <p className="text-xs text-white/80 leading-relaxed pt-1">
            {result.taxScopeSummary}
          </p>
        </div>

        <div className="bg-white border border-[#e4dccf] rounded-lg p-4 text-xs text-[#57534e] space-y-1.5">
          <p className="font-semibold text-[#141413]">Practical Compliance Checklist:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>NRIs &amp; RNORs file <strong>ITR-2</strong> or <strong>ITR-3</strong> (never ITR-1 / ITR-4) and are excluded from the resident Sec 156 (87A) rebate.</li>
            <li>Foreign Tax Credit claims under DTAA require <strong>Form 44</strong> (Rule 76; earlier Form 67) + TRC / Form 41 (Rule 125).</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
