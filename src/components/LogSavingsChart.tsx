"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { TaxBreak } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";

const MIN_SAVINGS = 3_000;
const MAX_SAVINGS = 15_000_000;
const TICKS = [
  { value: 5_000, label: "₹5k" },
  { value: 25_000, label: "₹25k" },
  { value: 100_000, label: "₹1L" },
  { value: 500_000, label: "₹5L" },
  { value: 2_500_000, label: "₹25L" },
  { value: 10_000_000, label: "₹1Cr+" },
];

function toLogPct(val: number): number {
  const clamped = Math.max(MIN_SAVINGS, Math.min(MAX_SAVINGS, val));
  const minLog = Math.log10(MIN_SAVINGS);
  const maxLog = Math.log10(MAX_SAVINGS);
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 10000) / 100;
}

export type ChartBreakSummary = Pick<
  TaxBreak,
  | "slug"
  | "title"
  | "regime"
  | "kind"
  | "max_claim_amount_inr"
  | "max_tax_savings_top_slab_inr"
  | "featured_rank"
>;

export function LogSavingsChart({
  allBreaks,
  matchingSlugs,
  bracketRatePct,
  useProfileBracket = false,
  recommendedRegime = "new",
}: {
  allBreaks: ChartBreakSummary[];
  matchingSlugs: Set<string>;
  bracketRatePct?: number;
  useProfileBracket?: boolean;
  recommendedRegime?: "new" | "old" | "tie";
}) {
  function resolveSavings(b: ChartBreakSummary): number | null {
    if (b.max_tax_savings_top_slab_inr === null) return null;
    if (useProfileBracket && typeof bracketRatePct === "number") {
      if (b.regime === "old" && recommendedRegime === "new") return null;
      if (b.max_claim_amount_inr !== null && (b.kind === "deduction" || b.kind === "exemption")) {
        return Math.round(b.max_claim_amount_inr * (bracketRatePct / 100) * 1.04);
      }
    }
    return b.max_tax_savings_top_slab_inr;
  }

  const quantified = useMemo(
    () =>
      allBreaks
        .map((b) => ({ item: b, savings: resolveSavings(b) }))
        .filter(
          (x): x is { item: ChartBreakSummary; savings: number } =>
            typeof x.savings === "number" && x.savings > 0
        ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allBreaks, bracketRatePct, useProfileBracket, recommendedRegime]
  );

  const defaultFeatured = useMemo(() => {
    const firstMatch = quantified.find((x) => matchingSlugs.has(x.item.slug));
    return firstMatch ?? quantified[0] ?? null;
  }, [quantified, matchingSlugs]);

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const activeEntry =
    quantified.find((x) => x.item.slug === selectedSlug) ?? defaultFeatured;

  const matchingQuantifiedCount = quantified.filter((x) =>
    matchingSlugs.has(x.item.slug)
  ).length;

  return (
    <section
      aria-label="Annual tax savings visual scale"
      className="no-print bg-white border border-[#e3ddd3] rounded-lg p-4 sm:p-5 overflow-hidden"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#141413]">
            {useProfileBracket && typeof bracketRatePct === "number"
              ? `What each break can save in a year (at your ${bracketRatePct}% slab + 4% cess)`
              : "What each break can save in a year (top 30% + 4% cess rate)"}
          </h2>
          <p className="text-xs text-[#57534e] mt-0.5 tabular-nums">
            {matchingQuantifiedCount} of {quantified.length} quantified breaks match your filters · visual scale
          </p>
        </div>

        {activeEntry && (
          <div className="min-w-0 max-w-full text-xs bg-[#fdf2f0] border border-[#f5c6c0] rounded px-3 py-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-[#c23b22] tabular-nums whitespace-nowrap shrink-0">
              Up to {formatInr(activeEntry.savings)}
            </span>
            <span className="hidden sm:inline text-[#57534e] shrink-0">·</span>
            <Link
              href={`/breaks/${activeEntry.item.slug}`}
              className="min-w-0 inline-flex items-center gap-1 font-medium text-[#141413] hover:underline"
            >
              <span className="break-words leading-snug">{activeEntry.item.title}</span>
              <span className="shrink-0">→</span>
            </Link>
          </div>
        )}
      </div>

      {/* Interactive Strip Plot (inner relative box keeps 0%-100% dots inside padding) */}
      <div className="px-3 sm:px-4 select-none">
        <div className="relative h-14">
          <div className="absolute inset-x-0 top-6 h-[2px] bg-[#e3ddd3]" />

          {quantified.map(({ item, savings }, idx) => {
            const leftPct = toLogPct(savings);
            const isMatch = matchingSlugs.has(item.slug);
            const isActive = activeEntry?.item.slug === item.slug;
            const rowOffset = (idx % 3) * 6 - 6;

            return (
              <button
                key={item.slug}
                type="button"
                onMouseEnter={() => setSelectedSlug(item.slug)}
                onFocus={() => setSelectedSlug(item.slug)}
                onClick={() => setSelectedSlug(item.slug)}
                title={`${item.title} — up to ${formatInr(savings)}`}
                aria-label={`${item.title}, saves up to ${formatInr(savings)}`}
                style={{
                  left: `calc(${leftPct}% - 6px)`,
                  top: `${18 + rowOffset}px`,
                }}
                className={`absolute w-3 h-3 rounded-full transition-transform cursor-pointer ${
                  isActive
                    ? "bg-[#c23b22] ring-4 ring-[#c23b22]/20 scale-125 z-20"
                    : isMatch
                    ? "bg-[#c23b22]/80 hover:scale-125 z-10"
                    : "bg-[#d6cec0] opacity-55 hover:opacity-100 z-0"
                }`}
              />
            );
          })}
        </div>

        {/* Log Axis Ticks */}
        <div className="relative h-5 mt-1 text-[11px] text-[#57534e] tabular-nums">
          {TICKS.map((tick) => {
            const leftPct = toLogPct(tick.value);
            return (
              <span
                key={tick.label}
                style={{ left: `${leftPct}%`, transform: "translateX(-50%)" }}
                className="absolute whitespace-nowrap"
              >
                {tick.label}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
