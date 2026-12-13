"use client";

import { useMemo, useState } from "react";
import { Home } from "lucide-react";
import { computeHraExemption, computeSec80GGDeduction } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";

export function Rent80GGCalculator() {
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
          <Home className="w-4 h-4" />
          <span>No-HRA Rent Deduction (Sec 134 / 80GG — Old Regime)</span>
        </div>
        <p className="text-xs text-[#57534e]">
          For freelancers, self-employed professionals, unemployed/laid-off renters, and salaried employees receiving zero HRA.
        </p>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label htmlFor="rent-gg-inc">
            <span className="font-medium text-[#141413] block mb-1">Adjusted Total Income (₹)</span>
            <input
              id="rent-gg-inc"
              type="number"
              min={0}
              step={1}
              value={income || ""}
              onChange={(e) => setIncome(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="rent-gg-paid">
            <span className="font-medium text-[#141413] block mb-1">Annual Rent Paid (₹)</span>
            <input
              id="rent-gg-paid"
              type="number"
              min={0}
              step={1}
              value={annualRent || ""}
              onChange={(e) => setAnnualRent(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
        </div>

        <div className="space-y-1.5 text-xs text-[#1c1917]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={receivesHra}
              onChange={(e) => setReceivesHra(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Receiving HRA in salary</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={ownsHome}
              onChange={(e) => setOwnsHome(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Own house at work city or claiming self-occupied NAV elsewhere</span>
          </label>
        </div>

        <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-4 text-xs space-y-1.5 tabular-nums">
          {gg.disqualifiedReason ? (
            <p className="text-[#a83226]">{gg.disqualifiedReason}</p>
          ) : (
            <>
              <p className="flex justify-between text-sm font-semibold">
                <span className="text-[#141413]">Allowed Sec 134 / 80GG:</span>
                <span className="text-[#166534]">{formatInr(gg.deductibleInr)}</span>
              </p>
              <p className="text-[#57534e]">
                Least of: Rent − 10% income ({formatInr(gg.ruleBreakdown.rentOverTenPctIncomeInr)}), 25% of income ({formatInr(gg.ruleBreakdown.twentyFivePctIncomeCapInr)}), or ₹60,000 (₹5,000/mo).
              </p>
            </>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
          <Home className="w-4 h-4 text-[#c23b22]" />
          <span>Salaried HRA Exemption (Rules 2026 · Rule 279 8-Metro 50%)</span>
        </div>
        <p className="text-xs text-[#57534e]">
          Notified Income-tax Rules, 2026 expands 50% HRA cap to Bengaluru, Hyderabad, Pune, and Ahmedabad alongside Delhi, Mumbai, Kolkata, and Chennai.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label htmlFor="rent-hra-basic">
            <span className="font-medium text-[#141413] block mb-1">Basic + DA (₹)</span>
            <input
              id="rent-hra-basic"
              type="number"
              min={0}
              step={1}
              value={basicPlusDa || ""}
              onChange={(e) => setBasicPlusDa(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="rent-hra-rec">
            <span className="font-medium text-[#141413] block mb-1">HRA Received (₹)</span>
            <input
              id="rent-hra-rec"
              type="number"
              min={0}
              step={1}
              value={hraReceived || ""}
              onChange={(e) => setHraReceived(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="rent-hra-city">
            <span className="font-medium text-[#141413] block mb-1">Work City</span>
            <select
              id="rent-hra-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-2.5 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2]"
            >
              {["Bengaluru", "Hyderabad", "Pune", "Ahmedabad", "Mumbai", "Delhi", "Kolkata", "Chennai", "Other city (40%)"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded p-4 text-xs space-y-1 tabular-nums">
          <p className="flex justify-between text-sm font-semibold">
            <span className="text-[#141413]">Exempt HRA (Old Regime):</span>
            <span className="text-[#166534]">{formatInr(hraExempt)}</span>
          </p>
          <p className="text-[#166534]">
            City tier applied: {city.startsWith("Other") ? "40% Non-Metro" : "50% Rule 279 Metro"} · Uses your annual rent entered on the left ({formatInr(annualRent)}).
          </p>
        </div>
      </div>
    </div>
  );
}
