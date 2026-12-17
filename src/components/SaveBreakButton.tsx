"use client";

import { Bookmark } from "lucide-react";
import { toggleSavedSlug, useSavedSlugs } from "@/lib/storage";

export function SaveBreakButton({
  slug,
  compact = false,
}: {
  slug: string;
  compact?: boolean;
}) {
  const savedSlugs = useSavedSlugs();
  const saved = savedSlugs.includes(slug);

  return (
    <button
      type="button"
      onClick={() => toggleSavedSlug(slug)}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved list" : "Save tax break"}
      className={`inline-flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
        compact ? "px-3 py-1.5" : "px-3.5 py-2"
      } ${
        saved
          ? "bg-emerald-50 border-emerald-400 text-emerald-700"
          : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
      }`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-emerald-600" : ""}`} />
      <span>{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
