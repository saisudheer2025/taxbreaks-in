import Link from "next/link";
import { loadAllBreaks } from "@/lib/content";
import { RegimeBadge } from "@/components/RegimeBadge";

export const metadata = {
  title: "All Tax Breaks A to Z",
  description: "Alphabetical directory of Indian income tax breaks for FY 2026–27.",
  alternates: { canonical: "/all" },
};

export default function AllBreaksIndexPage() {
  const breaks = [...loadAllBreaks()].sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
          Complete Index
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
          All {breaks.length} tax breaks, A to Z
        </h1>
        <p className="text-sm text-[#57534e] mt-2">
          Flat single-page directory with Income-tax Act, 2025 & 1961 Act section references.
        </p>
      </div>

      <div className="bg-white border border-[#e4dccf] rounded-lg divide-y divide-[#e4dccf]">
        {breaks.map((b) => (
          <div
            key={b.slug}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <Link
                href={`/breaks/${b.slug}`}
                className="font-medium text-[#1c1917] hover:text-[#a83226]"
              >
                {b.title}
              </Link>
              <p className="text-xs text-[#57534e] mt-0.5">
                {b.act_2025_section}
                {b.act_1961_section ? ` · Earlier: ${b.act_1961_section}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-[#57534e]">{b.amount_label}</span>
              <RegimeBadge regime={b.regime} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
