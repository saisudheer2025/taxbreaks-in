import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Calculator,
  CalendarClock,
  Laptop,
  Lock,
  TrendingUp,
} from "lucide-react";
import {
  getLiveCalendarDeadlines,
  loadAllBreaks,
} from "@/lib/content";
import { formatIndiaDate, formatInr } from "@/lib/format";
import { getSiteUrl, getTodayIstIso } from "@/lib/site-url";
import { FAQS, FaqSection } from "@/components/FaqSection";
import { HomeQuickStartStrip } from "@/components/HomeQuickStartStrip";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { RegimeBadge } from "@/components/RegimeBadge";

export const revalidate = 900;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const breaks = loadAllBreaks();
  const deadlines = await getLiveCalendarDeadlines();

  const siteUrl = getSiteUrl();
  const todayIso = getTodayIstIso();
  const nextDeadline =
    deadlines.find((d) => d.date >= todayIso) ?? deadlines[deadlines.length - 1];

  const EVERYDAY_TOP_SLUGS = [
    "standard-deduction-salaried",
    "ppf-public-provident-fund",
    "health-insurance-self-80d",
    "house-rent-allowance-hra",
    "employer-nps-80ccd2",
    "home-loan-interest-24b",
  ];
  const bySlug = new Map(breaks.map((b) => [b.slug, b]));
  const pickedEveryday = EVERYDAY_TOP_SLUGS.map((s) => bySlug.get(s)).filter(
    (b): b is NonNullable<typeof b> => Boolean(b)
  );
  const topSixBreaks =
    pickedEveryday.length >= 6
      ? pickedEveryday.slice(0, 6)
      : [...breaks]
          .filter((b) => b.featured_rank !== undefined)
          .sort((a, b) => (a.featured_rank ?? 9999) - (b.featured_rank ?? 9999))
          .slice(0, 6);

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "TaxBreaks.in",
        url: siteUrl,
        description:
          "Plain-English Indian income tax calculators and source-linked tax savers for Tax Year 2026–27.",
        inLanguage: "en-IN",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/directory?q={search_term_string}`,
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
    <div className="max-w-6xl mx-auto px-4 py-5 sm:py-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PrintLetterhead subtitle="India Income Tax Breaks & Calculators (FY 2026–27)" />

      {/* Hero: Left Value Prop + Right Interactive Salary Slider */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Old vs. New Regime · Instant Check</span>
          </span>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
            Keep more of your salary,{" "}
            <span className="text-emerald-600">legally.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Slide your income to see whether the Old or New Tax Regime saves you more—explained in plain English with zero jargon.
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 hover:text-emerald-700 transition-colors"
            >
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>100% private on your device · Zero AI →</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/directory"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span>Browse {breaks.length} tax savers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/tools"
              className="text-sm font-semibold text-emerald-700 hover:underline underline-offset-4"
            >
              All 10 calculators →
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <HomeQuickStartStrip />
        </div>
      </section>

      {/* Needs Attention Right Now: New Tool + Next Deadline (front & center on Home) */}
      <section aria-label="Needs attention right now" className="no-print grid grid-cols-1 md:grid-cols-2 gap-3">
        <Link
          href="/tools/msme"
          className="group flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-5 py-4 hover:border-emerald-400 hover:shadow-sm transition-all"
        >
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white whitespace-nowrap">
              New · Action Tool
            </span>
            <p className="text-sm font-bold text-slate-900 group-hover:text-emerald-800">
              MSME Mar 31 Disallowance &amp; 18.75% Interest Auditor
            </p>
            <p className="text-xs text-slate-600 leading-snug">
              RBI hiked Bank Rate to 6.25% on Dec 4, 2026. Check your vendor bills privately in your browser.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        {nextDeadline ? (
          <Link
            href={`/calendar#${nextDeadline.id}`}
            className="group flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 px-5 py-4 hover:border-amber-400 hover:shadow-sm transition-all"
          >
            <div className="space-y-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white whitespace-nowrap">
                <CalendarClock className="w-3 h-3" />
                Next Deadline · {formatIndiaDate(nextDeadline.date)}
              </span>
              <p className="text-sm font-bold text-slate-900 group-hover:text-amber-900">
                {nextDeadline.title}
              </p>
              <p className="text-xs text-slate-600 leading-snug">
                View all FY 2026–27 cutoffs &amp; download .ics calendar reminders.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ) : (
          <Link
            href="/ai-safety"
            className="group flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 hover:border-emerald-300 hover:shadow-sm transition-all"
          >
            <div className="space-y-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white whitespace-nowrap">
                DPDP May 2027
              </span>
              <p className="text-sm font-bold text-slate-900">
                AI Safety &amp; Settings Checklist for Indian Firms
              </p>
              <p className="text-xs text-slate-600 leading-snug">
                Lock down Claude Team &amp; ChatGPT Business before uploading client data.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
          </Link>
        )}
      </section>

      {/* StanfordTax-inspired 4-item trust & KPI bento strip */}
      <section
        aria-label="Platform highlights"
        className="no-print grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4 sm:p-5"
      >
        {[
          { kpi: "FY 2026–27", label: "Income-tax Act, 2025 ready" },
          { kpi: String(breaks.length), label: "Source-linked tax savers" },
          { kpi: "100%", label: "Browser-local privacy" },
          { kpi: "₹0", label: "Free · No login needed" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white/90 border border-slate-200/60 px-4 py-3 text-center sm:text-left"
          >
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {item.kpi}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">{item.label}</p>
          </div>
        ))}
      </section>

      {/* Ignition-inspired horizontal 5-step process strip */}
      <section aria-label="How it works" className="no-print space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          How TaxBreaks works
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {[
            { step: "1", title: "Compare", desc: "Slide income & scenario" },
            { step: "2", title: "Pick Regime", desc: "See exact Old vs New winner" },
            { step: "3", title: "Claim Breaks", desc: "Filter eligible rules" },
            { step: "4", title: "Save Proofs", desc: "Track cutoffs & MSME bills" },
            { step: "5", title: "File ITR", desc: "Download clean summary" },
          ].map((s, idx, arr) => (
            <div
              key={s.step}
              className={`relative flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-xs ${
                idx === arr.length - 1 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 tabular-nums">
                {s.step}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">{s.title}</p>
                <p className="text-[11px] text-slate-500 leading-snug">{s.desc}</p>
              </div>
              {idx < arr.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="hidden lg:block absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-3.5 h-3.5 text-slate-300"
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4 Big Situation Cards */}
      <section aria-label="Choose your situation" className="no-print space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Pick what fits your year
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/compare"
            className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <Calculator className="w-5 h-5" />
            </div>
            <p className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
              Salaried &amp; Pension
            </p>
            <p className="text-xs text-slate-500 mt-1">
              HRA, NPS &amp; Old vs. New check
            </p>
          </Link>

          <Link
            href="/directory?who=Self-employed"
            className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-sky-300 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
              <Laptop className="w-5 h-5" />
            </div>
            <p className="text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
              Freelancer / 44ADA
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Pay tax on just 50% of receipts
            </p>
          </Link>

          <Link
            href="/tools/capital-loss"
            className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-violet-300 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <p className="text-base font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
              Stocks &amp; Mutual Funds
            </p>
            <p className="text-xs text-slate-500 mt-1">
              ₹1.25L tax-free gains &amp; loss set-off
            </p>
          </Link>

          <Link
            href="/tools/layoff-gratuity"
            className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-amber-300 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <BriefcaseBusiness className="w-5 h-5" />
            </div>
            <p className="text-base font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
              Laid Off / Job Switch
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Gratuity, leave encashment &amp; PF
            </p>
          </Link>
        </div>
      </section>

      {/* Top 6 Most Popular Tax Savers (Visual Grid — replaces 412-row homepage spreadsheet) */}
      <section aria-label="Popular tax savers" className="no-print space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Most-used tax savers
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Start with the 6 rules most Indians claim first.
            </p>
          </div>
          <Link
            href="/directory"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline underline-offset-4 whitespace-nowrap"
          >
            <span>Explore all {breaks.length} rules</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topSixBreaks.map((item) => (
            <Link
              key={item.slug}
              href={`/breaks/${item.slug}`}
              className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <RegimeBadge regime={item.regime} />
                <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                  {item.title}
                </h3>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {item.max_tax_savings_top_slab_inr !== null
                    ? `Save up to ${formatInr(item.max_tax_savings_top_slab_inr)}/yr`
                    : item.amount_label}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <FaqSection />
    </div>
  );
}
