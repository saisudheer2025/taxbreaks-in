"use client";

import { useMemo, useState } from "react";
import { Globe2 } from "lucide-react";
import { determineResidencyStatusSec6 } from "@tax-engine/core";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";
import { WizardShell } from "@/components/ui/WizardShell";

export function ResidencySec6Calculator() {
  const [step, setStep] = useState(1);
  const [showAll, setShowAll] = useState(false);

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
    [
      daysCur,
      days4Y,
      days7Y,
      nr9Of10,
      leavingEmployment,
      visitingPio,
      incOver15L,
      statelessCitizen,
    ]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <WizardShell
          step={step}
          totalSteps={2}
          stepLabels={["Days in India", "NRI / RNOR Checks"]}
          onStepChange={setStep}
          showAll={showAll}
          onToggleShowAll={() => setShowAll((v) => !v)}
          onBack={() => setStep(1)}
          onNext={() => setStep(2)}
          nextLabel="Next: NRI / RNOR Checks"
        >
          {(showAll || step === 1) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                1. Physical stay in India
              </h2>

              <SliderNumberInput
                id="res-tool-cur"
                label="Days in India during FY 2026–27"
                unit="days"
                value={daysCur}
                max={366}
                step={1}
                onChange={setDaysCur}
              />

              <SliderNumberInput
                id="res-tool-4y"
                label="Total days in India over prior 4 years"
                unit="days"
                value={days4Y}
                max={1461}
                step={10}
                onChange={setDays4Y}
              />

              <SliderNumberInput
                id="res-tool-7y"
                label="Total days in India over prior 7 years"
                unit="days"
                value={days7Y}
                max={2557}
                step={10}
                onChange={setDays7Y}
              />
            </div>
          )}

          {(showAll || step === 2) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                2. Citizenship &amp; income tests (Section 6)
              </h2>

              <ToggleChipGroup
                question="Are you an Indian citizen / PIO settled abroad visiting India?"
                value={visitingPio ? "yes" : "no"}
                onChange={(v) => setVisitingPio(v === "yes")}
                options={[
                  { value: "yes", label: "Yes, visiting from abroad" },
                  { value: "no", label: "No" },
                ]}
              />

              <ToggleChipGroup
                question="Is your Indian-sourced income above ₹15 Lakh?"
                hint="Triggers the 120-day RNOR rule for visiting citizens/PIOs."
                value={incOver15L ? "yes" : "no"}
                onChange={(v) => setIncOver15L(v === "yes")}
                options={[
                  { value: "yes", label: "Yes (> ₹15 Lakh)" },
                  { value: "no", label: "No (≤ ₹15 Lakh)" },
                ]}
              />

              <ToggleChipGroup
                question="Non-Resident in at least 9 of the last 10 years?"
                value={nr9Of10 ? "yes" : "no"}
                onChange={(v) => setNr9Of10(v === "yes")}
                options={[
                  { value: "yes", label: "Yes (9+ of 10 yrs NR)" },
                  { value: "no", label: "No" },
                ]}
              />

              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leavingEmployment}
                    onChange={(e) => setLeavingEmployment(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-600"
                  />
                  <span>Indian citizen leaving India for employment / ship crew (Sec 6(3))</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={statelessCitizen}
                    onChange={(e) => setStatelessCitizen(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-600"
                  />
                  <span>Not liable to tax in any other country (Sec 6(7) Deemed Resident test)</span>
                </label>
              </div>
            </div>
          )}
        </WizardShell>
      </div>

      <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <Globe2 className="w-4 h-4" />
            <span>Determined Status · {result.matchedClause}</span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-white">
            {result.status} — {result.title}
          </p>
          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            {result.taxScopeSummary}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 text-xs text-slate-600 space-y-2 shadow-xs">
          <p className="font-bold text-slate-900">Practical Compliance Checklist</p>
          <ul className="list-disc pl-4 space-y-1.5">
            <li>
              NRIs &amp; RNORs file <strong>ITR-2</strong> or <strong>ITR-3</strong> (never ITR-1 / ITR-4) and are excluded from the resident Sec 156 (87A) rebate.
            </li>
            <li>
              Foreign Tax Credit claims under DTAA require <strong>Form 44</strong> (Rule 76; earlier Form 67) + TRC / Form 41 (Rule 125).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
