"use client";

import { useMemo, useState } from "react";
import { HeartHandshake } from "lucide-react";
import { compute80GWithLimit } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";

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
      <div className="lg:col-span-6 bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
          <HeartHandshake className="w-4 h-4" />
          <span>Donation Details (Section 133 / 80G — Old Regime Only)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label htmlFor="don-agti">
            <span className="font-medium text-[#141413] block mb-1">Adjusted Gross Total Income (₹)</span>
            <input
              id="don-agti"
              type="number"
              min={0}
              step={1}
              value={agti || ""}
              onChange={(e) => setAgti(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="don-amt">
            <span className="font-medium text-[#141413] block mb-1">Donation paid (₹)</span>
            <input
              id="don-amt"
              type="number"
              min={0}
              step={1}
              value={donationAmt || ""}
              onChange={(e) => setDonationAmt(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
            />
          </label>
          <label htmlFor="don-pct" className="sm:col-span-2">
            <span className="font-medium text-[#141413] block mb-1">Fund / Institution Rate</span>
            <select
              id="don-pct"
              value={pct}
              onChange={(e) => setPct(Number(e.target.value) as 50 | 100)}
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2]"
            >
              <option value={50}>50% (Most charitable trusts / NGOs with 80G approval)</option>
              <option value={100}>100% (Notified relief funds & approved institutions)</option>
            </select>
          </label>
        </div>

        <div className="space-y-2 text-xs text-[#1c1917]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasQualifyingCap}
              onChange={(e) => setHasQualifyingCap(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Subject to 10% Adjusted GTI qualifying limit (most Section 80G NGOs/trusts)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={cashDonation}
              onChange={(e) => setCashDonation(e.target.checked)}
              className="w-4 h-4 rounded accent-[#141413]"
            />
            <span>Paid in cash above ₹2,000 (100% disallowed u/s 133(20))</span>
          </label>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[#141413] text-white rounded-lg p-5 space-y-2 tabular-nums">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#fde68a]">
            Allowed Section 133 (80G) Deduction
          </p>
          <p className="font-serif-display text-3xl font-medium text-[#4ade80]">
            {formatInr(finalDeductible)}
          </p>
          {hasQualifyingCap && !cashDonation && (
            <p className="text-xs text-white/80">
              10% AGTI ceiling = {formatInr(limitedResult.eligibleCeilingInr)} · Qualifying amount capped at {formatInr(Math.min(donationAmt, limitedResult.eligibleCeilingInr))}.
            </p>
          )}
          {cashDonation && (
            <p className="text-xs text-[#fecaca]">
              Cash donations over ₹2,000 are completely ineligible—only UPI/cheque/bank transfers qualify, backed by Form 10BE certificate.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
