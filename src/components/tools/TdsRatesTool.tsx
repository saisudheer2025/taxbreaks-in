"use client";

import { useMemo, useState } from "react";
import { Scale, Search } from "lucide-react";
import { PUBLIC_TDS_RATES_2026 } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";

const DEDUCTION_PRESETS = [
  { id: "194J_prof", label: "Professional Fee (194J · 10% · ₹50k/yr)", rate: 10, threshold: 50_000, period: "year" },
  { id: "194J_tech", label: "Technical Service / Call Centre (194J · 2% · ₹50k/yr)", rate: 2, threshold: 50_000, period: "year" },
  { id: "194C_ind", label: "Contractor Individual/HUF (194C · 1% · ₹30k/₹1L)", rate: 1, threshold: 30_000, period: "single" },
  { id: "194C_comp", label: "Contractor Company/LLP (194C · 2% · ₹30k/₹1L)", rate: 2, threshold: 30_000, period: "single" },
  { id: "194H", label: "Commission / Brokerage (194H · 2% · ₹20k/yr)", rate: 2, threshold: 20_000, period: "year" },
  { id: "194I_b", label: "Office / Commercial Rent (194I · 10% · ₹50k/mo)", rate: 10, threshold: 50_000, period: "month" },
  { id: "194IB", label: "Individual Tenant Residential Rent (194IB · 2% · >₹50k/mo)", rate: 2, threshold: 50_000, period: "month" },
  { id: "194IA", label: "Immovable Property ≥ ₹50L (194IA · 1%)", rate: 1, threshold: 5_000_000, period: "transaction" },
  { id: "194A_bank", label: "Bank Interest Non-Senior (194A · 10% · ₹50k/yr)", rate: 10, threshold: 50_000, period: "year" },
  { id: "194A_sr", label: "Bank Interest Senior 60+ (194A · 10% · ₹1L/yr)", rate: 10, threshold: 100_000, period: "year" },
];

export function TdsRatesTool() {
  const [query, setQuery] = useState("");
  const [presetId, setPresetId] = useState(DEDUCTION_PRESETS[0].id);
  const [paymentAmt, setPaymentAmt] = useState(120_000);
  const [missingPan, setMissingPan] = useState(false);

  const selected =
    DEDUCTION_PRESETS.find((p) => p.id === presetId) ?? DEDUCTION_PRESETS[0];

  const filteredRates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PUBLIC_TDS_RATES_2026;
    return PUBLIC_TDS_RATES_2026.filter((r) =>
      `${r.nature} ${r.legacy1961} ${r.sec2025} ${r.note}`.toLowerCase().includes(q)
    );
  }, [query]);

  const crossesThreshold =
    selected.id === "194IB" || selected.id === "194IA"
      ? paymentAmt >= selected.threshold && (selected.id === "194IA" || paymentAmt > selected.threshold)
      : paymentAmt > selected.threshold;
  const effectiveRate = missingPan ? Math.max(selected.rate, 20) : selected.rate;
  const tdsAmount = crossesThreshold ? Math.round((paymentAmt * effectiveRate) / 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
            <Scale className="w-4 h-4" />
            <span>Quick Invoice / Rent TDS Deduction Estimator (Sec 393)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label htmlFor="tds-preset" className="sm:col-span-2">
              <span className="font-medium text-[#141413] block mb-1">
                Nature of payment
              </span>
              <select
                id="tds-preset"
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2]"
              >
                {DEDUCTION_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="tds-amt">
              <span className="font-medium text-[#141413] block mb-1">
                Payment / Rent / Property value (₹)
              </span>
              <input
                id="tds-amt"
                type="number"
                min={0}
                step={1}
                value={paymentAmt || ""}
                onChange={(e) => setPaymentAmt(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>

            <label htmlFor="tds-nopan" className="flex items-center gap-2 sm:pt-5 cursor-pointer">
              <input
                id="tds-nopan"
                type="checkbox"
                checked={missingPan}
                onChange={(e) => setMissingPan(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Recipient has no PAN (20% Sec 397 / 206AA)</span>
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#141413] text-white rounded-lg p-5 space-y-2 tabular-nums">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#fde68a]">
            TDS to Deduct ({effectiveRate}%)
          </p>
          <p className="font-serif-display text-3xl font-medium">
            {formatInr(tdsAmount)}
          </p>
          <p className="text-xs text-white/80">
            Net vendor / landlord payout:{" "}
            <strong className="text-white">{formatInr(Math.max(0, paymentAmt - tdsAmount))}</strong>
          </p>
          <p className="text-[11px] text-white/70 pt-1">
            {crossesThreshold
              ? `Crosses the ${formatInr(selected.threshold)} ${selected.period} threshold.`
              : `Below/within the ${formatInr(selected.threshold)} ${selected.period} threshold (₹0 TDS unless aggregate limit crossed).`}
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif-display text-xl font-medium text-[#141413]">
            FY 2026–27 Section 393 Resident TDS Schedule
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#57534e] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter 194J, rent, interest..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-[#e4dccf] bg-[#faf7f2]"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-[#efece4] rounded-md">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f6f2] text-[#57534e] border-b border-[#efece4]">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Payment Nature</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">2025 / 1961</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Rate</th>
                <th className="px-3 py-2.5 font-semibold">Threshold</th>
                <th className="px-3 py-2.5 font-semibold">Rule Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece4]">
              {filteredRates.map((row) => (
                <tr key={row.legacy1961}>
                  <td className="px-3 py-2.5 font-medium text-[#141413]">{row.nature}</td>
                  <td className="px-3 py-2.5 text-[#57534e] whitespace-nowrap">
                    {row.sec2025} ({row.legacy1961})
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-[#c23b22] whitespace-nowrap">
                    {row.rateLabel}
                  </td>
                  <td className="px-3 py-2.5 text-[#141413]">{row.thresholdInrLabel}</td>
                  <td className="px-3 py-2.5 text-[#57534e]">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
