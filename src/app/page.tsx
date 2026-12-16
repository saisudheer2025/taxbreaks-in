import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Calculator,
  CalendarClock,
  TrendingDown,
  Wrench,
} from "lucide-react";
import {
  getLiveCalendarDeadlines,
  loadAllBreaks,
  loadCapGroups,
  loadTaxMyths,
} from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { getSiteUrl, getTodayIstIso } from "@/lib/site-url";
import {
  DirectoryExplorer,
  type DirectoryBreakSummary,
} from "@/components/DirectoryExplorer";
import { FAQS, FaqSection } from "@/components/FaqSection";
import { MythBusterSection } from "@/components/MythBusterSection";
import { PrintLetterhead } from "@/components/PrintLetterhead";

export const revalidate = 900;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const myths = loadTaxMyths();
  const deadlines = await getLiveCalendarDeadlines();

  const siteUrl = getSiteUrl();
  const todayIso = getTodayIstIso();
  const nextDeadline =
    deadlines.find((d) => d.date >= todayIso) ?? deadlines[deadlines.length - 1];

  const directoryBreaks: DirectoryBreakSummary[] = breaks.map((b) => ({
    slug: b.slug,
    title: b.title,
    summary: b.summary,
    regime: b.regime,
    kind: b.kind,
    done_by: b.done_by,
    entity_types: b.entity_types,
    topics: b.topics,
    personas: b.personas,
    act_2025_section: b.act_2025_section,
    act_1961_section: b.act_1961_section,
    deadline_code: b.deadline_code,
    cap_group_id: b.cap_group_id,
    max_claim_amount_inr: b.max_claim_amount_inr,
    max_tax_savings_top_slab_inr: b.max_tax_savings_top_slab_inr,
    amount_label: b.amount_label,
    featured_rank: b.featured_rank,
  }));

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "TaxBreaks.in",
        url: siteUrl,
        description:
          "Source-linked Indian income tax breaks directory and Old vs. New regime estimator for Tax Year 2026–27 (Income-tax Act, 2025 mapped to 1961 Act).",
        inLanguage: "en-IN",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PrintLetterhead subtitle="India Income Tax Breaks Directory (FY 2026–27)" />

      {/* Editorial Outcome Hero */}
      <section className="no-print mb-8 pb-8 border-b border-[#e3ddd3]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-2">
              India · Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027)
            </p>
            <h1 className="font-serif-display text-3xl sm:text-5xl font-medium tracking-tight text-[#141413] leading-[1.08]">
              Keep more of your income, without the tax-code guesswork.
            </h1>
            <p className="text-base sm:text-lg text-[#57534e] mt-3 leading-relaxed">
              {breaks.length} source-linked tax breaks, 8 separate calculators, and deterministic Old vs. New regime math—mapped across the{" "}
              <strong className="text-[#141413] font-medium">Income-tax Act, 2025</strong> and{" "}
              <strong className="text-[#141413] font-medium">1961 Act</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors whitespace-nowrap"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>Compare Old vs. New Regime</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#e3ddd3] bg-white text-sm font-medium text-[#141413] hover:bg-[#efece4] transition-colors whitespace-nowrap"
              >
                <Wrench className="w-4 h-4 text-[#c23b22] shrink-0" />
                <span>All 8 dedicated tools</span>
              </Link>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <Link
                  href="/crosswalk"
                  className="text-[#57534e] hover:text-[#141413] underline underline-offset-4 whitespace-nowrap"
                >
                  1961 ↔ 2025 Crosswalk
                </Link>
                <Link
                  href="/changes"
                  className="text-[#57534e] hover:text-[#141413] underline underline-offset-4 whitespace-nowrap"
                >
                  What changed in 2026–27
                </Link>
              </div>
            </div>
          </div>

          {nextDeadline && (
            <Link
              href={`/calendar#${nextDeadline.id}`}
              className="lg:w-80 bg-white border border-[#e3ddd3] rounded-lg p-4 hover:border-[#c23b22] transition-colors shrink-0"
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
                <CalendarClock className="w-3.5 h-3.5" />
                <span>Next statutory date</span>
              </div>
              <p className="text-sm font-semibold text-[#141413] tabular-nums">
                {formatIndiaDate(nextDeadline.date)} · {nextDeadline.title}
              </p>
              <p className="text-xs text-[#57534e] mt-1 leading-relaxed">
                {nextDeadline.description}
              </p>
            </Link>
          )}
        </div>

        {/* 4 Outcome Quick-Start Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-7">
          <Link
            href="/compare"
            className="group bg-white border border-[#e3ddd3] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#c23b22] mb-1.5">
              <span>SALARIED &amp; INDIVIDUALS</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-sm font-semibold text-[#141413]">
              Compare Old vs. New Regime
            </p>
            <p className="text-xs text-[#57534e] mt-1 leading-relaxed">
              Check your exact tax, ₹12.75L Sec 156 (87A) rebate cliff, or import Prefill JSON.
            </p>
          </Link>

          <Link
            href="/tools/layoff-gratuity"
            className="group bg-white border border-[#e3ddd3] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#c23b22] mb-1.5">
              <span className="inline-flex items-center gap-1">
                <BriefcaseBusiness className="w-3.5 h-3.5" />
                LAID OFF OR SWITCHING
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-sm font-semibold text-[#141413]">
              Severance &amp; Gratuity Package
            </p>
            <p className="text-xs text-[#57534e] mt-1 leading-relaxed">
              Split taxable severance from ₹20L gratuity, ₹25L leave encashment, and EPF shield.
            </p>
          </Link>

          <Link
            href="/tools/capital-loss"
            className="group bg-white border border-[#e3ddd3] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#c23b22] mb-1.5">
              <span className="inline-flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" />
                STOCKS, MF &amp; CRYPTO
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-sm font-semibold text-[#141413]">
              Capital Gains &amp; Loss Set-Off
            </p>
            <p className="text-xs text-[#57534e] mt-1 leading-relaxed">
              Apply ₹1.25L equity LTCG exemption, STCL/LTCL rules, and 8-year carry-forward.
            </p>
          </Link>

          <Link
            href="/tools"
            className="group bg-white border border-[#e3ddd3] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#c23b22] mb-1.5">
              <span className="inline-flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5" />
                DEDICATED TOOLS HUB
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-sm font-semibold text-[#141413]">
              Advance Tax, NRI, TDS &amp; MSME
            </p>
            <p className="text-xs text-[#57534e] mt-1 leading-relaxed">
              8 standalone tools: Sec 403 advance tax, Sec 6 residency, Rule 279 HRA, 43B(h).
            </p>
          </Link>
        </div>
      </section>

      <DirectoryExplorer breaks={directoryBreaks} capGroups={capGroups} />
      <MythBusterSection myths={myths} />
      <FaqSection />
    </div>
  );
}
