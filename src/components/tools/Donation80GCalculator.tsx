"use client";

import { useMemo, useState } from "react";
import { HeartHandshake } from "lucide-react";
import { compute80GWithLimit } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";

export function Donation80GCalculator() {
  const [agti, setAgti] = useState(1_500_000);
  const [donationAmt, setDonationAmt] = useState(200_000);
  const [pct, setPct] = useState<50 | 100>(50);
  const [hasQualifyingCap, setHasQualifyingCap] = useState(true);
  const [cashDonation, setCashDonation] = useState(false);

  const limitedResult = useMemo(
    () =>
      compute80GWithLimit({
        adjustedGrossTotalIncomeInr: agti,
        qualifyingDonationInr: donationAmt,
        deductionPct: pct,
      }),
    [agti, donationAmt, pct]
  );

  const finalDeductible = cashDonation
    ? 0
    : hasQualifyingCap
      ? limitedResult.deductibleInr
      : Math.round((donationAmt * pct) / 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">
          Donation Details (Sec 133 / 80G — Old Regime Only)
        </h2>

        <SliderNumberInput
          id="don-amt"
          label="Donation Amount Paid"
          value={donationAmt}
          max={500_000}
          step={5_000}
          onChange={setDonationAmt}
        />

        <SliderNumberInput
          id="don-agti"
          label="Adjusted Gross Total Income"
          hint="Used to calculate the 10% qualifying ceiling for NGOs."
          value={agti}
          max={5_000_000}
          step={50_000}
          onChange={setAgti}
        />

        <ToggleChipGroup
          question="Deduction percentage of the fund / trust"
          value={String(pct)}
          onChange={(v) => setPct(Number(v) as 50 | 100)}
          options={[
            { value: "50", label: "50% (Most NGOs & trusts)" },
            { value: "100", label: "100% (Notified relief funds)" },
          ]}
        />

        <ToggleChipGroup
          question="How did you pay the donation?"
          value={cashDonation ? "cash" : "digital"}
          onChange={(v) => setCashDonation(v === "cash")}
          options={[
            { value: "digital", label: "UPI / Bank / Cheque" },
            { value: "cash", label: "Cash above ₹2,000" },
          ]}
        />

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={hasQualifyingCap}
            onChange={(e) => setHasQualifyingCap(e.target.checked)}
            className="w-4 h-4 rounded accent-emerald-600"
          />
          <span>Subject to 10% Adjusted GTI qualifying limit (most 80G trusts)</span>
        </label>
      </div>

      <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-2.5 tabular-nums shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <HeartHandshake className="w-4 h-4" />
            <span>Allowed Section 133 (80G) Deduction</span>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-emerald-400">
            {formatInr(finalDeductible)}
          </p>
          {hasQualifyingCap && !cashDonation && (
            <p className="text-xs text-slate-300">
              10% AGTI ceiling = {formatInr(limitedResult.eligibleCeilingInr)} · Qualifying amount capped at{" "}
              {formatInr(Math.min(donationAmt, limitedResult.eligibleCeilingInr))}.
            </p>
          )}
          {cashDonation && (
            <p className="text-xs text-rose-300">
              Cash donations over ₹2,000 are 100% ineligible — only UPI, cheque, or bank transfers qualify with Form 10BE.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
