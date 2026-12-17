"use client";

import React from "react";
import { TaxTooltip } from "@/components/TaxTooltip";
import { formatIndianWords } from "@/lib/format";
import { PLAIN_TAX_GLOSSARY } from "@/lib/plain-glossary";

export interface SliderNumberInputProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max: number;
  step?: number;
  unit?: "inr" | "days" | "years" | "percent";
  glossaryKey?: keyof typeof PLAIN_TAX_GLOSSARY;
  onChange: (v: number) => void;
}

/**
 * Dual tactile slider + exact numeric input box with automatic Indian Rupee
 * word formatting (Lakhs / Crores) so users never have to count zeros.
 */
export function SliderNumberInput({
  id,
  label,
  hint,
  value,
  min = 0,
  max,
  step = 10000,
  unit = "inr",
  glossaryKey,
  onChange,
}: SliderNumberInputProps) {
  const safeVal = Number.isFinite(value) ? value : 0;
  const sliderVal = Math.min(max, Math.max(min, safeVal));

  const formatUnitSuffix = () => {
    if (unit === "days") return `${safeVal} days`;
    if (unit === "years") return `${safeVal} yrs`;
    if (unit === "percent") return `${safeVal}%`;
    return formatIndianWords(safeVal);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 transition-colors focus-within:border-emerald-500">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <label htmlFor={id} className="text-sm font-semibold text-slate-900">
              {label}
            </label>
            {glossaryKey ? <TaxTooltip glossaryKey={glossaryKey} /> : null}
          </div>
          {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 focus-within:border-emerald-600 focus-within:bg-white">
            {unit === "inr" ? (
              <span className="mr-1 text-xs font-semibold text-slate-400">₹</span>
            ) : null}
            <input
              id={id}
              type="number"
              min={min}
              step={1}
              inputMode="numeric"
              value={safeVal === 0 ? "" : safeVal}
              placeholder="0"
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === "") {
                  onChange(0);
                  return;
                }
                const parsed = Math.max(min, Number(raw));
                onChange(Number.isFinite(parsed) ? parsed : 0);
              }}
              className="w-28 bg-transparent text-right text-sm font-semibold text-slate-900 tabular-nums outline-none sm:w-32"
            />
            {unit === "days" ? (
              <span className="ml-1 text-xs font-medium text-slate-400">days</span>
            ) : unit === "years" ? (
              <span className="ml-1 text-xs font-medium text-slate-400">yrs</span>
            ) : unit === "percent" ? (
              <span className="ml-1 text-xs font-medium text-slate-400">%</span>
            ) : null}
          </div>
          <span className="text-[11px] font-medium text-emerald-700 tabular-nums">
            {formatUnitSuffix()}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <input
          type="range"
          aria-label={`${label} slider`}
          min={min}
          max={max}
          step={step}
          value={sliderVal}
          onChange={(e) => onChange(Number(e.target.value))}
          className="fintech-slider w-full cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400 tabular-nums">
          <span>
            {unit === "inr" ? formatIndianWords(min) : `${min} ${unit === "percent" ? "%" : unit}`}
          </span>
          <span>
            {unit === "inr"
              ? `${formatIndianWords(max)}+`
              : `${max} ${unit === "percent" ? "%" : unit}`}
          </span>
        </div>
      </div>
    </div>
  );
}
