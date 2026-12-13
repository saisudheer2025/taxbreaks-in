import Link from "next/link";
import { notFound } from "next/navigation";
import {
  loadAllBreaks,
  loadCalendarDeadlines,
  loadCapGroups,
} from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { getAllPersonaEntries } from "@/lib/slugs";
import { TaxBreakListCard } from "@/components/TaxBreakListCard";

export async function generateStaticParams() {
  return getAllPersonaEntries(loadAllBreaks()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getAllPersonaEntries(loadAllBreaks()).find(
    (p) => p.slug === slug
  );
  if (!entry) return { title: "Audience not found" };
  return {
    title: `Tax Breaks for ${entry.name} (FY 2026–27)`,
    description: `${entry.count} Indian income tax deductions, exemptions, and reliefs relevant to ${entry.name}.`,
    alternates: { canonical: `/for/${entry.slug}` },
  };
}

export default async function PersonaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const deadlines = loadCalendarDeadlines();
  const entry = getAllPersonaEntries(breaks).find((p) => p.slug === slug);
  if (!entry) notFound();

  const matchingBreaks = breaks.filter((b) => b.personas.includes(entry.name));
  const matchingDeadlines = deadlines.filter((d) =>
    d.personas.includes(entry.name)
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div>
        <nav className="text-xs text-[#57534e] mb-3 flex items-center gap-1.5">
          <Link href="/" className="underline underline-offset-4 hover:text-[#1c1917]">
            Tax breaks
          </Link>
          <span>/</span>
          <span>Who it’s for</span>
          <span>/</span>
          <span className="text-[#1c1917] font-medium">{entry.name}</span>
        </nav>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
          Tax breaks for: {entry.name}
        </h1>
        <p className="text-sm text-[#57534e] mt-2">
          {matchingBreaks.length} applicable break{matchingBreaks.length === 1 ? "" : "s"} in FY 2026–27 ·{" "}
          <Link
            href={`/?who=${encodeURIComponent(entry.name)}`}
            className="text-[#a83226] underline"
          >
            Open in interactive filter view →
          </Link>
        </p>
      </div>

      {matchingDeadlines.length > 0 && (
        <div className="bg-[#fdf2f0] border border-[#f5c6c0] rounded-lg p-4 text-xs text-[#1c1917] space-y-1">
          <p className="font-semibold uppercase tracking-wider text-[#a83226]">
            Key deadlines for {entry.name}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {matchingDeadlines.map((d) => (
              <Link
                key={d.id}
                href={`/calendar#${d.id}`}
                className="underline hover:text-[#a83226] tabular-nums"
              >
                {formatIndiaDate(d.date)} · {d.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <TaxBreakListCard breaks={matchingBreaks} capGroups={capGroups} />
    </div>
  );
}
