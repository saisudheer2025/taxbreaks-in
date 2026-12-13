"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Printer, Search } from "lucide-react";
import type { TaxBreak } from "@tax-engine/core";
import { RegimeBadge } from "./RegimeBadge";

type QuickCategory =
  | "all"
  | "essentials"
  | "business"
  | "salary"
  | "capital_gains"
  | "chapter_viii"
  | "abroad";

const CATEGORY_CHIPS: Array<{ id: QuickCategory; label: string }> = [
  { id: "all", label: "All mapped sections" },
  { id: "essentials", label: "Everyday essentials" },
  { id: "business", label: "Business, MSME & LLP" },
  { id: "salary", label: "Salary, HRA & Perquisites" },
  { id: "capital_gains", label: "Capital Gains & Home" },
  { id: "chapter_viii", label: "Chapter VIII (80C–80U)" },
  { id: "abroad", label: "NRI & DTAA" },
];

export function ActCrosswalkClient({ breaks }: { breaks: TaxBreak[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<QuickCategory>("all");
  const [showNotes, setShowNotes] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...breaks].sort((a, b) =>
      (a.featured_rank ?? 9999) - (b.featured_rank ?? 9999) ||
      (a.act_1961_section || "").localeCompare(b.act_1961_section || "")
    );

    return sorted.filter((b) => {
      if (category === "essentials") {
        if (!b.featured_rank) return false;
      } else if (category === "business") {
        const isBiz =
          b.topics.includes("Business & self-employment") ||
          b.entity_types.some((e) =>
            ["MSME / Udyam", "LLP", "Domestic Company", "Partnership Firm"].includes(e)
          );
        if (!isBiz) return false;
      } else if (category === "salary") {
        if (!b.topics.includes("Salary & benefits")) return false;
      } else if (category === "capital_gains") {
        const isCg =
          b.topics.includes("Home & rent") ||
          b.topics.includes("Rental property") ||
          b.slug.includes("capital-gains") ||
          b.slug.includes("ltcg") ||
          b.slug.includes("stcg");
        if (!isCg) return false;
      } else if (category === "chapter_viii") {
        if (!/80|Chapter VIII|Section 123|Section 124|Section 125|Section 126|Section 127|Section 128|Section 129|Section 13[0-9]|Section 14[0-9]|Section 15[0-4]/i.test(
          `${b.act_1961_section ?? ""} ${b.act_2025_section}`
        )) {
          return false;
        }
      } else if (category === "abroad") {
        if (!b.topics.includes("Overseas & NRIs") && !b.entity_types.includes("NRI")) {
          return false;
        }
      }

      if (!q) return true;
      return [
        b.act_1961_section ?? "",
        b.act_2025_section,
        b.title,
        b.summary,
        b.plain_english ?? "",
        ...b.entity_types,
        ...(b.itr_forms ?? []),
        ...(b.compliance_forms ?? []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [breaks, query, category]);

  return (
    <div className="space-y-4">
      <div className="no-print bg-white border border-[#e3ddd3] rounded-lg p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#57534e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="crosswalk-search"
              name="crosswalkQuery"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Filter by 1961 or 2025 section (e.g. "80C", "123", "44ADA", "43B(h)", "115BAA")'
              aria-label="Search 1961 to 2025 section mapping"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              aria-pressed={showNotes}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border whitespace-nowrap cursor-pointer ${
                showNotes
                  ? "bg-[#a83226] text-white border-[#a83226]"
                  : "bg-white text-[#1c1917] border-[#e4dccf] hover:bg-[#f3ede2]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Illustrations &amp; caveats {showNotes ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2] whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>Print sheet</span>
            </button>
          </div>
        </div>

        {/* Quick Category Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#f3ede2]">
          {CATEGORY_CHIPS.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`min-h-[36px] inline-flex items-center relative px-3 py-1.5 text-xs rounded-full border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1c1917] text-white border-[#1c1917]"
                    : "bg-[#faf7f2] text-[#57534e] border-[#e4dccf] hover:text-[#1c1917]"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-[#57534e] tabular-nums">
        Showing {filtered.length} of {breaks.length} mapped statutory provisions
      </p>

      {/* Mobile & Tablet Stacked Cards (Zero horizontal clipping on narrow viewports) */}
      <div className="lg:hidden space-y-3 no-print">
        {filtered.map((b) => (
          <article
            key={`card-${b.slug}`}
            className="bg-white border border-[#e3ddd3] rounded-lg p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1c1917]">
                {b.act_2025_section}
              </span>
              <span className="text-[#57534e]">
                1961 Act: {b.act_1961_section || "—"}
              </span>
            </div>
            <Link
              href={`/breaks/${b.slug}`}
              className="block font-medium text-sm text-[#1c1917] hover:text-[#a83226]"
            >
              {b.title}
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <RegimeBadge regime={b.regime} />
              <span className="text-xs font-medium text-[#1c1917] tabular-nums">
                {b.amount_label}
              </span>
            </div>
            {showNotes && (
              <div className="p-2.5 rounded bg-[#faf7f2] border border-[#e4dccf] text-xs space-y-1">
                <p className="text-[#1c1917]">
                  {b.worked_example || b.plain_english || b.summary}
                </p>
                {b.watch_out_for[0] && (
                  <p className="text-[#a83226]">
                    <strong>Key caveat:</strong> {b.watch_out_for[0]}
                  </p>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Desktop Scoped Scroll Table with Balanced Column Widths (Always visible in Print) */}
      <div className="hidden lg:block print:block bg-white border border-[#e3ddd3] rounded-lg max-h-[70vh] overflow-auto print-scroll-reset">
        <table className="w-full text-sm text-left table-fixed">
          <thead className="bg-[#f3ede2] border-b border-[#e4dccf] text-[11px] uppercase tracking-wider text-[#57534e] sticky top-0 z-10">
            <tr>
              <th className="w-36 px-4 py-3 font-semibold">1961 Act</th>
              <th className="w-40 px-4 py-3 font-semibold">2025 Act</th>
              <th className="px-4 py-3 font-semibold">Provision &amp; Forms</th>
              <th className="w-32 px-4 py-3 font-semibold">Regime</th>
              <th className="w-44 px-5 py-3 font-semibold text-right">Limit / Treatment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f3ede2]">
            {filtered.map((b) => (
              <tr key={b.slug} className="align-top hover:bg-[#faf7f2]/60">
                <td className="px-4 py-3 font-medium text-[#57534e] break-words">
                  {b.act_1961_section || "—"}
                </td>
                <td className="px-4 py-3 font-semibold text-[#1c1917] break-words">
                  {b.act_2025_section}
                  {b.official_source_url && (
                    <a
                      href={b.official_source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={b.sources?.[0]?.title ?? "Open official source"}
                      className="no-print ml-1.5 inline-flex items-center text-[11px] font-normal text-[#a83226] hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/breaks/${b.slug}`}
                    className="font-medium text-[#1c1917] hover:text-[#a83226]"
                  >
                    {b.title}
                  </Link>
                  {(b.itr_forms || b.compliance_forms) && (
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {b.itr_forms?.map((f) => (
                        <span
                          key={f}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#f3ede2] text-[#1c1917]"
                        >
                          {f}
                        </span>
                      ))}
                      {b.compliance_forms?.map((f) => (
                        <span
                          key={f}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#1d4ed8]"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}

                  {showNotes && (
                    <div className="mt-2 p-2.5 rounded bg-[#faf7f2] border border-[#e4dccf] text-xs space-y-1">
                      {b.worked_example ? (
                        <p className="text-[#1c1917]">
                          <strong>Illustration:</strong> {b.worked_example}
                        </p>
                      ) : (
                        <p className="text-[#57534e]">{b.plain_english ?? b.summary}</p>
                      )}
                      {b.watch_out_for[0] && (
                        <p className="text-[#a83226]">
                          <strong>Key caveat:</strong> {b.watch_out_for[0]}
                        </p>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <RegimeBadge regime={b.regime} />
                </td>
                <td className="px-5 py-3 text-right text-xs font-medium text-[#1c1917] tabular-nums">
                  {b.amount_label}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
