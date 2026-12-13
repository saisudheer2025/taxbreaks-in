"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CalendarPlus,
  Check,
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
import { generateIcsCalendar } from "@/lib/ics";
import {
  decodeSlugsFromShare,
  encodeSlugsForShare,
  formatInr,
  readSavedSlugs,
  useSavedSlugs,
  writeSavedSlugs,
} from "@/lib/storage";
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

  const sharedParam = searchParams.get("list") || "";
  const decodedCount = useMemo(
    () => (sharedParam ? decodeSlugsFromShare(sharedParam).length : 0),
    [sharedParam]
  );

  // Write shared query list to external localStorage store cleanly (no setState in effect)
  useEffect(() => {
    if (!sharedParam) return;
    const decoded = decodeSlugsFromShare(sharedParam);
    if (decoded.length > 0) {
      const merged = Array.from(new Set([...readSavedSlugs(), ...decoded]));
      writeSavedSlugs(merged);
    }
  }, [sharedParam]);

  const savedBreaks = useMemo(() => {
    const map = new Map(breaks.map((b) => [b.slug, b]));
    return savedSlugs
      .map((s) => map.get(s))
      .filter((b): b is TaxBreak => Boolean(b));
  }, [breaks, savedSlugs]);

  const conflicts = useMemo(
    () => detectCapConflicts(savedBreaks, capGroups),
    [savedBreaks, capGroups]
  );

  const overlappingConflicts = conflicts.filter((c) => c.isOverlapping);
  const oldOnlySaved = savedBreaks.filter((b) => b.regime === "old");
  const newOnlySaved = savedBreaks.filter((b) => b.regime === "new");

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
      "TaxBreaks.in — Saved Tax Break Deadlines"
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "saved-tax-deadlines-2026-27.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {decodedCount > 0 && (
        <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg px-4 py-3 text-sm text-[#166534]">
          Synced {decodedCount} shared tax breaks into your browser’s saved list.
        </div>
      )}

      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-[#e3ddd3] rounded-lg p-4">
        <p className="text-sm text-[#57534e] tabular-nums">
          <strong className="text-[#1c1917]">{savedBreaks.length}</strong> saved tax break
          {savedBreaks.length === 1 ? "" : "s"} on this device
        </p>

        {savedBreaks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/agent?mode=saved"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#fde68a]" />
              <span>Analyze in AI Prompt Studio</span>
            </Link>
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e4dccf] bg-[#faf7f2] hover:bg-[#f3ede2] cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#166534]" />
                  <span>Sync URL copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Copy cross-device sync link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={downloadSavedIcs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e4dccf] bg-[#faf7f2] hover:bg-[#f3ede2] cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Export .ics deadlines</span>
            </button>
            <button
              type="button"
              onClick={() => writeSavedSlugs([])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#fecaca] text-[#a83226] hover:bg-[#fdf2f0] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          </div>
        )}
      </div>

      {overlappingConflicts.length > 0 && (
        <section
          aria-label="Shared cap overlap warnings"
          className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#92400e] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#92400e]">
                Shared Statutory Cap Overlap Detected
              </h2>
              <p className="text-xs text-[#78350f] mt-1">
                You saved multiple items that compete for the same statutory cap. Do not sum their individual maximums—the combined ceiling still applies.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {overlappingConflicts.map((c) => (
              <div
                key={c.capGroup.id}
                className="bg-white border border-[#fde68a] rounded-md p-4 text-sm"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#1c1917]">
                    {c.capGroup.label} ({c.capGroup.act_2025_ref} / {c.capGroup.act_1961_ref})
                  </p>
                  <p className="text-xs font-semibold text-[#a83226] tabular-nums">
                    Combined limit: {formatInr(c.effectiveCapInr)} (individual maximums total{" "}
                    {formatInr(c.naiveSumClaimInr)} — {formatInr(c.overstatedByInr)} cannot be stacked)
                  </p>
                </div>
                <p className="text-xs text-[#57534e] mt-1">
                  Competing saved items:{" "}
                  {c.matchedBreaks.map((b) => b.title).join(" + ")}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {oldOnlySaved.length > 0 && newOnlySaved.length > 0 && (
        <div className="bg-[#fdf2f0] border border-[#f5c6c0] rounded-lg p-4 text-xs text-[#a83226]">
          <strong>Regime mix notice:</strong> Your list includes both{" "}
          <strong>{oldOnlySaved.length} Old-Regime-only</strong> breaks and{" "}
          <strong>{newOnlySaved.length} New-Regime-only</strong> breaks. You can only file under one regime per tax year—use the{" "}
          <Link href="/compare" className="underline font-semibold">
            Regime Estimator
          </Link>{" "}
          to confirm which wins.
        </div>
      )}

      {savedBreaks.length === 0 ? (
        <div className="bg-white border border-[#e4dccf] rounded-lg p-12 text-center">
          <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
            No tax breaks saved yet
          </h2>
          <p className="text-sm text-[#57534e] mt-2 max-w-md mx-auto">
            Click <strong>Save</strong> on any tax break in the directory to track deadlines and detect overlapping 80C / 80D caps here.
          </p>
          <Link
            href="/"
            className="inline-block mt-5 px-4 py-2 text-sm font-medium rounded-md bg-[#1c1917] text-white"
          >
            Browse tax breaks
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#e4dccf] rounded-lg divide-y divide-[#e4dccf]">
          {savedBreaks.map((item) => (
            <div
              key={item.slug}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <RegimeBadge regime={item.regime} />
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#f3ede2] text-[#1c1917]">
                    {item.act_2025_section}
                  </span>
                </div>
                <Link
                  href={`/breaks/${item.slug}`}
                  className="font-serif-display text-lg font-medium text-[#1c1917] hover:text-[#a83226]"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-[#57534e] mt-1">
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
