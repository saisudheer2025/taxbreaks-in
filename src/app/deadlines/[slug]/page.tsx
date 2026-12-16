import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, Download } from "lucide-react";
import {
  getLiveCalendarDeadlines,
  loadAllBreaks,
  loadCapGroups,
} from "@/lib/content";
import {
  DEADLINE_DEFINITIONS,
  resolveLiveDeadlineDateLabel,
} from "@/lib/slugs";
import { TaxBreakListCard } from "@/components/TaxBreakListCard";

export const revalidate = 900;

export async function generateStaticParams() {
  return DEADLINE_DEFINITIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const def = DEADLINE_DEFINITIONS.find((d) => d.slug === slug);
  if (!def) return { title: "Deadline not found" };
  return {
    title: def.title,
    description: def.description,
    alternates: { canonical: `/deadlines/${def.slug}` },
  };
}

export default async function DeadlinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const def = DEADLINE_DEFINITIONS.find((d) => d.slug === slug);
  if (!def) notFound();

  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const liveDeadlines = await getLiveCalendarDeadlines();
  const { dateLabel, extendedNote } = resolveLiveDeadlineDateLabel(
    def.code,
    def.dateLabel,
    liveDeadlines
  );
  const matchingBreaks = breaks.filter((b) => b.deadline_code === def.code);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <nav className="text-xs text-[#57534e] mb-3 flex items-center gap-1.5">
            <Link href="/" className="underline underline-offset-4 hover:text-[#1c1917]">
              Tax breaks
            </Link>
            <span>/</span>
            <Link href="/calendar" className="underline underline-offset-4 hover:text-[#1c1917]">
              Deadlines
            </Link>
            <span>/</span>
            <span className="text-[#1c1917] font-medium">{dateLabel}</span>
          </nav>
          <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>{dateLabel}</span>
            </span>
            {extendedNote && (
              <span className="px-2 py-0.5 rounded bg-[#f0fdf4] text-[#166534] border border-[#bbf7d0] normal-case tracking-normal">
                {extendedNote}
              </span>
            )}
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
            {def.title}
          </h1>
          <p className="text-sm text-[#57534e] mt-2 max-w-2xl">
            {def.description} ({matchingBreaks.length} tax break
            {matchingBreaks.length === 1 ? "" : "s"}).
          </p>
        </div>

        <a
          href="/calendar.ics"
          download="taxbreaks-calendar.ics"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2] shrink-0"
        >
          <Download className="w-4 h-4" />
          Download .ics calendar
        </a>
      </div>

      <TaxBreakListCard breaks={matchingBreaks} capGroups={capGroups} />
    </div>
  );
}
