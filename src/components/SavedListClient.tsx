"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarPlus,
  Check,
  MessageCircle,
  Plus,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  detectCapConflicts,
  type CalendarDeadline,
  type CapGroup,
  type TaxBreak,
} from "@tax-engine/core";
import { formatWhatsAppShareUrl } from "@/lib/format";
import { generateIcsCalendar } from "@/lib/ics";
import {
  decodeSlugsFromShare,
  encodeSlugsForShare,
  formatInr,
  readSavedSlugs,
  toggleSavedSlug,
  useSavedSlugs,
  writeSavedSlugs,
} from "@/lib/storage";
import { GoalProgressBar } from "./GoalProgressBar";
import { RegimeBadge } from "./RegimeBadge";
import { SaveBreakButton } from "./SaveBreakButton";

export function SavedListClient({
  breaks,
  capGroups,
  deadlines,
}: {
  breaks: TaxBreak[];
  capGroups: CapGroup[];
  deadlines: CalendarDeadline[];
}) {
  const searchParams = useSearchParams();
  const savedSlugs = useSavedSlugs();
  const [copiedShare, setCopiedShare] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const sharedParam = searchParams.get("list") || "";
  const decodedCount = useMemo(
    () => decodeSlugsFromShare(sharedParam).length,
    [sharedParam]
  );

  useEffect(() => {
    const incoming = decodeSlugsFromShare(sharedParam);
    if (incoming.length === 0) return;
    const merged = Array.from(new Set([...readSavedSlugs(), ...incoming]));
    writeSavedSlugs(merged);
  }, [sharedParam]);

  const savedBreaks = useMemo(() => {
    const map = new Map(breaks.map((b) => [b.slug, b]));
    return savedSlugs
      .map((slug) => map.get(slug))
      .filter((b): b is TaxBreak => Boolean(b));
  }, [breaks, savedSlugs]);

  const starterRecommendations = useMemo(() => {
    return [...breaks]
      .filter((b) => b.featured_rank !== undefined)
      .sort((a, b) => (a.featured_rank ?? 9999) - (b.featured_rank ?? 9999))
      .slice(0, 4);
  }, [breaks]);

  const conflicts = useMemo(
    () => detectCapConflicts(savedBreaks, capGroups),
    [savedBreaks, capGroups]
  );

  const overlappingConflicts = conflicts.filter((c) => c.isOverlapping);
  const oldOnlySaved = savedBreaks.filter((b) => b.regime === "old");
  const newOnlySaved = savedBreaks.filter((b) => b.regime === "new");

  const whatsappText = useMemo(() => {
    const lines = [
      `My FY 2026–27 Tax-Saver Checklist (${savedBreaks.length} items):`,
      ...savedBreaks
        .slice(0, 8)
        .map((b) => `• ${b.title} (${b.amount_label})`),
      savedBreaks.length > 8
        ? `...and ${savedBreaks.length - 8} more`
        : "",
      "Checked on TaxBreaks.in/saved",
    ].filter(Boolean);
    return lines.join("\n");
  }, [savedBreaks]);

  async function copyShareLink() {
    const encoded = encodeSlugsForShare(savedSlugs);
    const url = `${window.location.origin}/saved?list=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  }

  function downloadSavedIcs() {
    const personas = new Set(savedBreaks.flatMap((b) => b.personas));
    const filteredDeadlines =
      personas.size > 0
        ? deadlines.filter((d) => d.personas.some((p) => personas.has(p)))
        : deadlines;
    const ics = generateIcsCalendar(
      filteredDeadlines.length > 0 ? filteredDeadlines : deadlines,
      "TaxBreaks.in — My Tax-Saver Deadlines"
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-tax-deadlines-2026-27.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleClearAll() {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setConfirmClear(false);
    writeSavedSlugs([]);
  }

  return (
    <div className="space-y-6">
      {decodedCount > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 text-sm text-emerald-900">
          Synced {decodedCount} shared tax breaks into your device checklist.
        </div>
      )}

      {savedBreaks.length > 0 && (
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Your Saved Checklist Summary
            </p>
            <p className="text-2xl sm:text-3xl font-bold mt-1 tabular-nums">
              {formatInr(
                savedBreaks.reduce(
                  (acc, b) => acc + (b.max_tax_savings_top_slab_inr ?? 0),
                  0
                )
              )}{" "}
              <span className="text-sm font-normal text-slate-300">
                combined max savings*
              </span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {oldOnlySaved.length} Old Regime · {newOnlySaved.length} New Regime ·{" "}
              {savedBreaks.length - oldOnlySaved.length - newOnlySaved.length} Both regimes
            </p>
          </div>
          <Link
            href="/compare"
            className="no-print inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition-colors whitespace-nowrap"
          >
            <span>Test in Regime Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
        <div className="space-y-0.5">
          <p className="text-sm text-slate-600 tabular-nums">
            <strong className="text-slate-900">{savedBreaks.length}</strong>{" "}
            item{savedBreaks.length === 1 ? "" : "s"} in your checklist on this device
          </p>
          {savedBreaks.length > 0 && (
            <p className="text-xs text-slate-500">
              {overlappingConflicts.length > 0
                ? `${overlappingConflicts.length} shared-limit warning${overlappingConflicts.length === 1 ? "" : "s"} flagged below`
                : "No overlapping 80C / 80D limit conflicts detected"}
            </p>
          )}
        </div>

        {savedBreaks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/compare"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <span>Check in calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={formatWhatsAppShareUrl(whatsappText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#bbf7d0] bg-[#f0fdf4] text-[#166534] hover:bg-[#dcfce7]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp list</span>
            </a>
            <button
              type="button"
              onClick={downloadSavedIcs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e4dccf] bg-[#faf7f2] hover:bg-[#f3ede2] cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Add dates (.ics)</span>
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e4dccf] bg-[#faf7f2] hover:bg-[#f3ede2] cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#166534]" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Copy sync URL</span>
                </>
              )}
            </button>
            <Link
              href="/agent?mode=saved"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#fde68a]" />
              <span>Ask AI</span>
            </Link>
            <button
              type="button"
              onClick={handleClearAll}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                confirmClear
                  ? "bg-[#a83226] text-white border-[#a83226]"
                  : "border-[#fecaca] text-[#a83226] hover:bg-[#fdf2f0]"
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{confirmClear ? "Tap again to clear all" : "Clear all"}</span>
            </button>
          </div>
        )}
      </div>

      {overlappingConflicts.length > 0 && (
        <section
          aria-label="Shared cap overlap warnings"
          className="bg-[#fffbeb] border border-[#fde68a] rounded-xl p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#92400e] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#92400e]">
                Heads up: These saved items share one combined tax limit
              </h2>
              <p className="text-xs text-[#78350f] mt-1">
                Don’t add their limits twice—even if you invest in all of them, your maximum deduction stays capped at the shared ceiling below.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {overlappingConflicts.map((c) => (
              <div
                key={c.capGroup.id}
                className="bg-white border border-[#fde68a] rounded-lg p-4 text-sm space-y-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#1c1917]">
                    {c.capGroup.label}{" "}
                    <span className="text-xs font-normal text-[#57534e]">
                      ({c.capGroup.act_2025_ref} / {c.capGroup.act_1961_ref})
                    </span>
                  </p>
                  <p className="text-xs font-semibold text-[#a83226] tabular-nums">
                    Max allowed together: {formatInr(c.effectiveCapInr)} (saving{" "}
                    {formatInr(c.overstatedByInr)} from double-counting)
                  </p>
                </div>
                <GoalProgressBar
                  label={`Combined items (${formatInr(c.naiveSumClaimInr)}) vs. ${formatInr(c.effectiveCapInr)} legal limit`}
                  currentInr={c.naiveSumClaimInr}
                  capInr={c.effectiveCapInr}
                  tone="vermilion"
                />
                <p className="text-xs text-[#57534e]">
                  Overlapping items:{" "}
                  {c.matchedBreaks.map((b) => b.title).join(" + ")}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {oldOnlySaved.length > 0 && newOnlySaved.length > 0 && (
        <div className="bg-[#fdf2f0] border border-[#f5c6c0] rounded-lg p-4 text-xs text-[#a83226]">
          <strong>Regime heads-up:</strong> Your checklist has{" "}
          <strong>{oldOnlySaved.length} Old-Regime-only</strong> break
          {oldOnlySaved.length === 1 ? "" : "s"} and{" "}
          <strong>{newOnlySaved.length} New-Regime-only</strong> break
          {newOnlySaved.length === 1 ? "" : "s"}. You can pick only one regime per year—use the{" "}
          <Link href="/compare" className="underline font-semibold">
            Old vs. New Calculator
          </Link>{" "}
          to see which saves more overall.
        </div>
      )}

      {savedBreaks.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="text-center max-w-lg mx-auto">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Start your tax-saver checklist in 1 tap
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Pick common Indian tax savers below to track your limits and check if any overlap—or browse the full directory.
            </p>
          </div>

          {starterRecommendations.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {starterRecommendations.map((starter) => (
                <div
                  key={starter.slug}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <RegimeBadge regime={starter.regime} />
                    <Link
                      href={`/breaks/${starter.slug}`}
                      className="block text-base font-bold text-slate-900 hover:text-emerald-700 mt-1.5"
                    >
                      {starter.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {starter.amount_label}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSavedSlug(starter.slug)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-emerald-600 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="text-center">
            <Link
              href="/directory"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-slate-900"
            >
              <span>Browse all {breaks.length} tax savers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 shadow-xs">
          {savedBreaks.map((item) => (
            <div
              key={item.slug}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <RegimeBadge regime={item.regime} />
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#f3ede2] text-[#1c1917] whitespace-nowrap">
                    {item.act_2025_section}
                  </span>
                </div>
                <Link
                  href={`/breaks/${item.slug}`}
                  className="font-serif-display text-lg font-medium text-[#1c1917] hover:text-[#a83226]"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-[#57534e] mt-1 tabular-nums">
                  {item.amount_label}
                </p>
              </div>
              <SaveBreakButton slug={item.slug} compact />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
