import Link from "next/link";
import { notFound } from "next/navigation";
import { loadAllBreaks, loadCapGroups, loadTaxMyths } from "@/lib/content";
import { getAllTopicEntries } from "@/lib/slugs";
import { TaxBreakListCard } from "@/components/TaxBreakListCard";

export async function generateStaticParams() {
  const breaks = loadAllBreaks();
  return getAllTopicEntries(breaks).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getAllTopicEntries(loadAllBreaks()).find((t) => t.slug === slug);
  if (!entry) return { title: "Topic not found" };
  return {
    title: `${entry.name} Tax Breaks (FY 2026–27)`,
    description: `All ${entry.count} Indian income tax breaks under ${entry.name} mapped across the Income-tax Act, 2025 and 1961 Act.`,
    alternates: { canonical: `/topics/${entry.slug}` },
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const myths = loadTaxMyths();
  const entry = getAllTopicEntries(breaks).find((t) => t.slug === slug);
  if (!entry) notFound();

  const matchingBreaks = breaks.filter((b) => b.topics.includes(entry.name));
  const topicMyths = myths.filter((m) => m.topics.includes(entry.name));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div>
        <nav className="text-xs text-[#57534e] mb-3 flex items-center gap-1.5">
          <Link href="/" className="underline underline-offset-4 hover:text-[#1c1917]">
            Tax breaks
          </Link>
          <span>/</span>
          <span>Topics</span>
          <span>/</span>
          <span className="text-[#1c1917] font-medium">{entry.name}</span>
        </nav>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
          {entry.name}
        </h1>
        <p className="text-sm text-[#57534e] mt-2">
          {matchingBreaks.length} tax break{matchingBreaks.length === 1 ? "" : "s"} for Indian Tax Year 2026–27 ·{" "}
          <Link
            href={`/?topic=${encodeURIComponent(entry.name)}`}
            className="text-[#a83226] underline"
          >
            Open in interactive filter view →
          </Link>
        </p>
      </div>

      <TaxBreakListCard breaks={matchingBreaks} capGroups={capGroups} />

      {topicMyths.length > 0 && (
        <section className="pt-4">
          <h2 className="font-serif-display text-2xl font-medium text-[#1c1917] mb-3">
            Common myths in {entry.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topicMyths.map((m) => (
              <div
                key={m.id}
                className="bg-white border border-[#e4dccf] rounded-lg p-4 text-sm"
              >
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#fdf2f0] text-[#a83226]">
                  {m.verdict}
                </span>
                <p className="font-medium text-[#1c1917] mt-2">“{m.claim}”</p>
                <p className="text-xs text-[#57534e] mt-1">{m.reality}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
