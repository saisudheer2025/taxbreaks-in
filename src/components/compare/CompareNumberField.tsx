"use client";

import { formatIndianWords } from "@/lib/format";
import type { PLAIN_TAX_GLOSSARY } from "@/lib/plain-glossary";
import { TaxTooltip } from "@/components/TaxTooltip";

export function CompareNumberField({
  id,
  label,
  hint,
  value,
  glossaryKey,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  glossaryKey?: keyof typeof PLAIN_TAX_GLOSSARY;
  onChange: (val: number) => void;
}) {
  return (
    <div className="block">
      <div className="flex items-start justify-between gap-1.5">
        <label htmlFor={id} className="block text-xs font-semibold text-slate-800">
          {label}
        </label>
        {glossaryKey && <TaxTooltip glossaryKey={glossaryKey} label={label} />}
      </div>
      {hint && <p className="text-[11px] text-slate-500 mt-0.5">{hint}</p>}
      <div className="relative mt-1.5">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
          ₹
        </span>
        <input
          id={id}
          name={id}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={value || ""}
          placeholder="0"
          onChange={(e) => {
            const parsed = Number(e.target.value);
            onChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
          }}
          className="w-full pl-8 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 focus:outline-none tabular-nums transition-all"
        />
      </div>
      {value >= 1_000 && (
        <p className="text-[11px] text-emerald-700 font-semibold mt-1 tabular-nums">
          {formatIndianWords(value)}
        </p>
      )}
    </div>
  );
}
