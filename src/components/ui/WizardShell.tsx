"use client";

import React from "react";
import { Check, ChevronLeft, ChevronRight, Layers } from "lucide-react";

export interface WizardShellProps {
  title?: string;
  step: number;
  totalSteps: number;
  stepLabels: string[];
  onStepChange: (n: number) => void;
  showAll?: boolean;
  onToggleShowAll?: () => void;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  skipLabel?: string;
  onSkip?: () => void;
  children: React.ReactNode;
}

/**
 * Conversational step-by-step wizard shell with clickable progress pills,
 * optional "Show all fields" power-user toggle, and clean Back/Skip/Next controls.
 */
export function WizardShell({
  title,
  step,
  totalSteps,
  stepLabels,
  onStepChange,
  showAll = false,
  onToggleShowAll,
  onBack,
  onNext,
  nextLabel,
  skipLabel,
  onSkip,
  children,
}: WizardShellProps) {
  const isFirst = step <= 1;
  const isLast = step >= totalSteps;

  return (
    <div className="space-y-5">
      {/* Top step bar + Show all toggle */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {title ? (
            <span className="mr-1 hidden text-xs font-semibold tracking-wide text-slate-400 uppercase sm:inline">
              {title}
            </span>
          ) : null}
          {stepLabels.map((label, idx) => {
            const num = idx + 1;
            const active = !showAll && step === num;
            const completed = !showAll && step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (showAll && onToggleShowAll) onToggleShowAll();
                  onStepChange(num);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-emerald-600 text-white shadow-xs"
                    : completed
                      ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : completed
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-300/70 text-slate-700"
                  }`}
                >
                  {completed ? <Check className="h-2.5 w-2.5" /> : num}
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {onToggleShowAll ? (
          <button
            type="button"
            onClick={onToggleShowAll}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              showAll
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{showAll ? "Step-by-step view" : "Show all fields"}</span>
          </button>
        ) : null}
      </div>

      {/* Main step body */}
      <div className="space-y-5">{children}</div>

      {/* Bottom navigation */}
      {!showAll && (onBack || onNext || onSkip) ? (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            {!isFirst && onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onSkip ? (
              <button
                type="button"
                onClick={onSkip}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              >
                {skipLabel ?? "Skip for now"}
              </button>
            ) : null}

            {!isLast && onNext ? (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
              >
                <span>{nextLabel ?? "Continue"}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
