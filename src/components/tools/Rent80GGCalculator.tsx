"use client";

import { useMemo, useState } from "react";
import { Home } from "lucide-react";
import { computeHraExemption, computeSec80GGDeduction } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";
import { WizardShell } from "@/components/ui/WizardShell";

export function Rent80GGCalculator() {
  const [step, setStep] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const [income, setIncome] = useState(900_000);
  const [annualRent, setAnnualRent] = useState(240_000);
  const [receivesHra, setReceivesHra] = useState(false);
  const [ownsHome, setOwnsHome] = useState(false);

  // Rule 279 HRA comparison
  const [basicPlusDa, setBasicPlusDa] = useState(500_000);
  const [hraReceived, setHraReceived] = useState(250_000);
  const [city, setCity] = useState("Bengaluru");

  const gg = useMemo(
    () =>
      computeSec80GGDeduction({
        totalIncomeBefore80GGInr: income,
        annualRentPaidInr: annualRent,
        receivesHra,
        ownsHomeAtWorkLocationOrSelfOccupied: ownsHome,
      }),
    [income, annualRent, receivesHra, ownsHome]
  );

  const hraExempt = useMemo(
    () =>
      computeHraExemption({
        hraReceivedInr: hraReceived,
        basicPlusDaInr: basicPlusDa,
        annualRentPaidInr: annualRent,
        city,
      }),
    [hraReceived, basicPlusDa, annualRent, city]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <WizardShell
          step={step}
          totalSteps={2}
          stepLabels={["Rent & Income", "HRA Details"]}
          onStepChange={setStep}
          showAll={showAll}
          onToggleShowAll={() => setShowAll((v) => !v)}
          onBack={() => setStep(1)}
          onNext={() => setStep(2)}
          nextLabel="Next: Compare HRA"
        >
          {(showAll || step === 1) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                1. Your rent &amp; income (Sec 134 / 80GG)
              </h2>

              <ToggleChipGroup
                question="Do you receive HRA in your salary?"
                value={receivesHra ? "yes" : "no"}
                onChange={(v) => setReceivesHra(v === "yes")}
                options={[
                  { value: "no", label: "No HRA (Freelancer / No-HRA job)" },
                  { value: "yes", label: "Yes, I get HRA in salary" },
                ]}
              />

              <SliderNumberInput
                id="rent-gg-paid"
                label="Annual Rent Paid"
                value={annualRent}
                max={1_200_000}
                step={12_000}
                onChange={setAnnualRent}
              />

              <SliderNumberInput
                id="rent-gg-inc"
                label="Adjusted Total Income"
                value={income}
                max={3_000_000}
                step={25_000}
                onChange={setIncome}
              />

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ownsHome}
                  onChange={(e) => setOwnsHome(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-600"
                />
                <span>Own house at work city or claiming self-occupied NAV elsewhere</span>
              </label>
            </div>
          )}

          {(showAll || step === 2) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                2. Salaried HRA check (Rule 279 · 8-Metro 50%)
              </h2>
              <p className="text-xs text-slate-500">
                Rules 2026 expands the 50% HRA cap to Bengaluru, Hyderabad, Pune, and Ahmedabad alongside Delhi, Mumbai, Kolkata, and Chennai.
              </p>

              <SliderNumberInput
                id="rent-hra-basic"
                label="Annual Basic + DA"
                value={basicPlusDa}
                max={2_500_000}
                step={25_000}
                onChange={setBasicPlusDa}
              />

              <SliderNumberInput
                id="rent-hra-rec"
                label="Annual HRA Received"
                value={hraReceived}
                max={1_000_000}
                step={10_000}
                onChange={setHraReceived}
              />

              <label htmlFor="rent-hra-city" className="block text-xs">
                <span className="font-semibold text-slate-800 block mb-1.5">Work City</span>
                <select
                  id="rent-hra-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900"
                >
                  {[
                    "Bengaluru",
                    "Hyderabad",
                    "Pune",
                    "Ahmedabad",
                    "Mumbai",
                    "Delhi",
                    "Kolkata",
                    "Chennai",
                    "Other city (40%)",
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </WizardShell>
      </div>

      <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 tabular-nums shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <Home className="w-4 h-4" />
            <span>Your Rent Tax Deduction (Old Regime)</span>
          </div>

          {receivesHra ? (
            <div>
              <p className="text-xs text-slate-400">Exempt HRA (Rule 279)</p>
              <p className="text-3xl sm:text-4xl font-bold text-emerald-400 mt-0.5">
                {formatInr(hraExempt)}
              </p>
              <p className="text-xs text-slate-300 mt-1">
                {city.startsWith("Other") ? "40% Non-Metro" : "50% Rule 279 Metro"} cap applied on {formatInr(annualRent)} annual rent.
              </p>
            </div>
          ) : gg.disqualifiedReason ? (
            <p className="text-sm font-medium text-amber-300">{gg.disqualifiedReason}</p>
          ) : (
            <div>
              <p className="text-xs text-slate-400">Allowed Sec 134 / 80GG Deduction</p>
              <p className="text-3xl sm:text-4xl font-bold text-emerald-400 mt-0.5">
                {formatInr(gg.deductibleInr)}
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Least of: Rent − 10% income ({formatInr(gg.ruleBreakdown.rentOverTenPctIncomeInr)}), 25% of income ({formatInr(gg.ruleBreakdown.twentyFivePctIncomeCapInr)}), or ₹60,000.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs tabular-nums shadow-xs">
          <p className="font-bold text-slate-900">Side-by-Side Reference</p>
          <p className="flex justify-between">
            <span className="text-slate-600">Sec 134 (80GG) No-HRA Limit:</span>
            <strong className="text-slate-900">
              {gg.disqualifiedReason ? "Not eligible" : formatInr(gg.deductibleInr)}
            </strong>
          </p>
          <p className="flex justify-between">
            <span className="text-slate-600">Salaried HRA Exempt (Rule 279):</span>
            <strong className="text-emerald-700">{formatInr(hraExempt)}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
