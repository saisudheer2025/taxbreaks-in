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
      className={`inline-flex items-center gap-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
        compact ? "px-2.5 py-1" : "px-3 py-1.5"
      } ${
        saved
          ? "bg-[#fdf2f0] border-[#a83226] text-[#a83226]"
          : "bg-white border-[#e4dccf] text-[#57534e] hover:text-[#1c1917] hover:bg-[#f3ede2]"
      }`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-[#a83226]" : ""}`} />
      <span>{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
