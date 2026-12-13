"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { OfficialUpdateItem, TaxBreak } from "@tax-engine/core";
import { formatIndiaDate } from "@/lib/format";

type UpdateFilter =
  | "all"
  | "Notification"
  | "Circular"
  | "Press Release"
  | "Act / Rules"
  | "impacted";

export function UpdatesExplorerClient({
  updates,
  breaks,
}: {
  updates: OfficialUpdateItem[];
  breaks: TaxBreak[];
}) {
  const [filter, setFilter] = useState<UpdateFilter>("all");
  const breakMap = useMemo(
    () => new Map(breaks.map((b) => [b.slug, b])),
    [breaks]
  );

  const filtered = useMemo(() => {
    if (filter === "all") return updates;
    if (filter === "impacted") return updates.filter((u) => u.requires_rule_review);
    return updates.filter((u) => u.category === filter);
  }, [updates, filter]);

  const chips: Array<{ id: UpdateFilter; label: string }> = [
    { id: "all", label: `All (${updates.length})` },
    {
      id: "impacted",
      label: `Affects tax breaks (${updates.filter((u) => u.requires_rule_review).length})`,
    },
    {
      id: "Notification",
      label: `Notifications (${updates.filter((u) => u.category === "Notification").length})`,
    },
    {
      id: "Act / Rules",
      label: `Act / Rules (${updates.filter((u) => u.category === "Act / Rules").length})`,
    },
    {
      id: "Circular",
      label: `Circulars (${updates.filter((u) => u.category === "Circular").length})`,
    },
    {
      id: "Press Release",
      label: `Press Releases (${updates.filter((u) => u.category === "Press Release").length})`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            className={`min-h-[36px] inline-flex items-center px-3 py-1.5 text-xs rounded-full border transition-colors cursor-pointer ${
              filter === c.id
                ? "bg-[#1c1917] text-white border-[#1c1917]"
                : "bg-white text-[#57534e] border-[#e4dccf] hover:text-[#1c1917]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#e4dccf] rounded-lg divide-y divide-[#e4dccf]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#57534e]">
            No updates in this category yet.
          </div>
        ) : (
          filtered.map((u) => (
            <article key={u.id} className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#1c1917] tabular-nums">
                  {formatIndiaDate(u.published_date)}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#f3ede2] text-[#1c1917] font-medium">
                  {u.category}
                </span>
                <span className="text-[#57534e]">{u.reference_no}</span>
                {u.requires_rule_review && (
                  <span className="px-2 py-0.5 rounded bg-[#fffbeb] text-[#92400e] border border-[#fde68a] font-medium">
                    Affects tax breaks
                  </span>
                )}
              </div>

              <h2 className="font-serif-display text-xl font-medium text-[#1c1917]">
                {u.title}
              </h2>
              <p className="text-sm text-[#57534e] leading-relaxed">
                {u.summary}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {u.impacted_slugs.map((slug) => {
                    const b = breakMap.get(slug);
                    if (!b) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/breaks/${slug}`}
                        className="text-[11px] px-2 py-0.5 rounded bg-[#fdf2f0] text-[#a83226] border border-[#fecaca] hover:underline"
                      >
                        {b.act_1961_section || b.act_2025_section}: {b.title}
                      </Link>
                    );
                  })}
                </div>

                <a
                  href={u.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1c1917] hover:text-[#a83226] underline shrink-0"
                >
                  Original source
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
