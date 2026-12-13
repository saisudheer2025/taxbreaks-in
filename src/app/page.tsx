import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, CalendarClock, GitCompareArrows } from "lucide-react";
import {
  loadAllBreaks,
  loadCalendarDeadlines,
  loadCapGroups,
  loadTaxMyths,
} from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { isReminderEmailConfigured } from "@/lib/env-status";
import { getSiteUrl, getTodayIstIso } from "@/lib/site-url";
import { DirectoryExplorer } from "@/components/DirectoryExplorer";
import { FAQS, FaqSection } from "@/components/FaqSection";
import { HeroReminderToggle } from "@/components/HeroReminderToggle";
import { HeroSealIllustration } from "@/components/HeroSealIllustration";
import { MythBusterSection } from "@/components/MythBusterSection";
import { PrintLetterhead } from "@/components/PrintLetterhead";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const myths = loadTaxMyths();
  const deadlines = loadCalendarDeadlines();

  const siteUrl = getSiteUrl();
  const todayIso = getTodayIstIso();
  const nextDeadline =
    deadlines.find((d) => d.date >= todayIso) ?? deadlines[deadlines.length - 1];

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

      {/* Editorial Hero */}
      <section className="no-print mb-8 pb-8 border-b border-[#e3ddd3]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-2">
              India · Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027)
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-medium tracking-tight text-[#141413] leading-[1.08]">
              India’s income tax breaks, decoded.
            </h1>
            <p className="text-base sm:text-lg text-[#57534e] mt-3 leading-relaxed">
              {breaks.length} deductions, exemptions, and business reliefs across individuals, MSMEs, LLPs, and companies—mapped between the{" "}
              <strong className="text-[#141413] font-medium">Income-tax Act, 2025</strong> and{" "}
              <strong className="text-[#141413] font-medium">1961 Act</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors whitespace-nowrap"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>Calculate tax (Old vs. New)</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href="/crosswalk"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#e3ddd3] bg-white text-sm font-medium text-[#141413] hover:bg-[#efece4] transition-colors whitespace-nowrap"
              >
                <GitCompareArrows className="w-4 h-4 text-[#c23b22] shrink-0" />
                <span>1961 ↔ 2025 Crosswalk</span>
              </Link>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <Link
                  href="/changes"
                  className="text-[#57534e] hover:text-[#141413] underline underline-offset-4 whitespace-nowrap"
                >
                  What changed in 2026–27
                </Link>
                <Link
                  href="/skills"
                  className="text-[#c23b22] hover:text-[#a6311b] underline underline-offset-4 font-medium whitespace-nowrap"
                >
                  AI Skills (.zip)
                </Link>
              </div>
            </div>

            <HeroReminderToggle emailConfigured={isReminderEmailConfigured()} />
          </div>

          <div className="flex flex-col sm:items-end gap-4 shrink-0">
            <HeroSealIllustration />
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
        </div>
      </section>

      <Suspense
        fallback={
          <div className="h-96 bg-white border border-[#e3ddd3] rounded-lg animate-pulse" />
        }
      >
        <DirectoryExplorer breaks={breaks} capGroups={capGroups} />
      </Suspense>
      <MythBusterSection myths={myths} />
      <FaqSection />
    </div>
  );
}
