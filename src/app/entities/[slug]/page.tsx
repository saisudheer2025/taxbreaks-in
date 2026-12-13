import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2 } from "lucide-react";
import { loadAllBreaks, loadCapGroups } from "@/lib/content";
import { getAllEntityEntries } from "@/lib/slugs";
import { TaxBreakListCard } from "@/components/TaxBreakListCard";

export async function generateStaticParams() {
  return getAllEntityEntries(loadAllBreaks()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getAllEntityEntries(loadAllBreaks()).find((e) => e.slug === slug);
  if (!entry) return { title: "Entity classification not found" };
  return {
    title: `${entry.name} Tax Breaks & Incentives (FY 2026–27)`,
    description: `All ${entry.count} Indian income tax deductions, exemptions, and rates applicable to ${entry.name} entities for Tax Year 2026–27.`,
    alternates: { canonical: `/entities/${entry.slug}` },
  };
}

export default async function EntityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const entry = getAllEntityEntries(breaks).find((e) => e.slug === slug);
  if (!entry) notFound();

  const matchingBreaks = breaks.filter((b) =>
    b.entity_types.includes(entry.name as typeof b.entity_types[number])
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div>
        <nav className="text-xs text-[#57534e] mb-3 flex items-center gap-1.5">
          <Link href="/" className="underline underline-offset-4 hover:text-[#1c1917]">
            Tax breaks
          </Link>
          <span>/</span>
          <span>Entity classification</span>
          <span>/</span>
          <span className="text-[#1c1917] font-medium">{entry.name}</span>
        </nav>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
          <Building2 className="w-3.5 h-3.5" />
          <span>Entity Classification</span>
        </div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
          Tax breaks for {entry.name}
        </h1>
        <p className="text-sm text-[#57534e] mt-2">
          {matchingBreaks.length} applicable break{matchingBreaks.length === 1 ? "" : "s"} in FY 2026–27 ·{" "}
          <Link
            href={`/?entity=${encodeURIComponent(entry.name)}`}
            className="text-[#a83226] underline"
          >
            Open in interactive filter view →
          </Link>
        </p>
      </div>

      <TaxBreakListCard breaks={matchingBreaks} capGroups={capGroups} />
    </div>
  );
}
