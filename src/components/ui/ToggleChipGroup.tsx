"use client";

import React from "react";
import { Check } from "lucide-react";

export interface ToggleChipOption {
  value: string;
  label: string;
  sub?: string;
  icon?: React.ReactNode;
}

export interface ToggleChipGroupProps {
  question: string;
  hint?: string;
  options: ToggleChipOption[];
  value: string | string[];
  multiple?: boolean;
  onChange: (val: string | string[]) => void;
  columns?: 2 | 3 | 4;
}

/**
 * Large, tactile Yes/No or multi-choice chip selector that makes tax inputs
 * feel like a fast 1-tap conversation instead of a spreadsheet form.
 */
export function ToggleChipGroup({
  question,
  hint,
  options,
  value,
  multiple = false,
  onChange,
  columns = 2,
}: ToggleChipGroupProps) {
  const selectedSet = new Set(Array.isArray(value) ? value : [value]);

  const handleToggle = (optValue: string) => {
    if (!multiple) {
      onChange(optValue);
      return;
    }
    const next = new Set(selectedSet);
    if (next.has(optValue)) {
      next.delete(optValue);
    } else {
      next.add(optValue);
    }
    onChange(Array.from(next));
  };

  const gridCols =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className="space-y-2.5">
      <div>
        <p className="text-sm font-semibold text-slate-900">{question}</p>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>

      <div className={`grid gap-2.5 ${gridCols}`}>
        {options.map((opt) => {
          const active = selectedSet.has(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleToggle(opt.value)}
              aria-pressed={active}
              className={`group flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600/30"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
              }`}
            >
              <div className="flex min-w-0 items-start gap-2.5">
                {opt.icon ? (
                  <span
                    className={`mt-0.5 shrink-0 ${
                      active ? "text-emerald-700" : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  >
                    {opt.icon}
                  </span>
                ) : null}
                <div className="min-w-0">
                  <div
                    className={`text-sm font-semibold ${
                      active ? "text-emerald-950" : "text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </div>
                  {opt.sub ? (
                    <div className="mt-0.5 text-xs leading-snug text-slate-500">{opt.sub}</div>
                  ) : null}
                </div>
              </div>

              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-300 bg-white text-transparent"
                }`}
              >
                <Check className="h-3 w-3" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
