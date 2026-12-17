"use client";

import { useMemo, useState } from "react";
import { Scale, Search } from "lucide-react";
import { PUBLIC_TDS_RATES_2026 } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";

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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <Scale className="w-4 h-4" />
            <span>Quick Invoice / Rent TDS Estimator (Sec 393)</span>
          </div>

          <label htmlFor="tds-preset" className="block text-xs">
            <span className="font-semibold text-slate-800 block mb-1.5">
              Nature of payment
            </span>
            <select
              id="tds-preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900"
            >
              {DEDUCTION_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <SliderNumberInput
            id="tds-amt"
            label="Payment / Rent / Property Value"
            value={paymentAmt}
            max={selected.id === "194IA" ? 15_000_000 : 1_000_000}
            step={selected.id === "194IA" ? 100_000 : 5_000}
            onChange={setPaymentAmt}
          />

          <ToggleChipGroup
            question="Does the recipient have a valid PAN?"
            hint="Missing PAN triggers higher 20% TDS under Sec 397 / 206AA."
            value={missingPan ? "no_pan" : "has_pan"}
            onChange={(v) => setMissingPan(v === "no_pan")}
            options={[
              { value: "has_pan", label: "Yes, PAN provided" },
              { value: "no_pan", label: "No PAN (20% rate)" },
            ]}
          />
        </div>

        <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-2.5 tabular-nums shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            TDS to Deduct ({effectiveRate}%)
          </p>
          <p className="text-3xl sm:text-4xl font-bold">
            {formatInr(tdsAmount)}
          </p>
          <p className="text-xs text-slate-300">
            Net vendor / landlord payout:{" "}
            <strong className="text-white">{formatInr(Math.max(0, paymentAmt - tdsAmount))}</strong>
          </p>
          <p className="text-[11px] text-slate-400 pt-1">
            {crossesThreshold
              ? `Crosses the ${formatInr(selected.threshold)} ${selected.period} threshold.`
              : `Below/within the ${formatInr(selected.threshold)} ${selected.period} threshold (₹0 TDS unless aggregate limit crossed).`}
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            FY 2026–27 Section 393 Resident TDS Schedule
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter 194J, rent, interest..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Payment Nature</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">2025 / 1961</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Rate</th>
                <th className="px-3 py-2.5 font-semibold">Threshold</th>
                <th className="px-3 py-2.5 font-semibold">Rule Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRates.map((row) => (
                <tr key={row.legacy1961}>
                  <td className="px-3 py-2.5 font-medium text-slate-900">{row.nature}</td>
                  <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                    {row.sec2025} ({row.legacy1961})
                  </td>
                  <td className="px-3 py-2.5 font-bold text-emerald-700 whitespace-nowrap">
                    {row.rateLabel}
                  </td>
                  <td className="px-3 py-2.5 text-slate-800">{row.thresholdInrLabel}</td>
                  <td className="px-3 py-2.5 text-slate-500">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
