import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Gavel,
  Landmark,
  RefreshCw,
  Scale,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import {
  getBreakBySlug,
  getLiveAutomationState,
  loadAllBreaks,
  loadCapGroups,
} from "@/lib/content";
import { formatDeadlineSummary, formatIndiaDate, formatInr } from "@/lib/format";
import { getPublicGitHubRepo, isGitHubTriageConfigured } from "@/lib/env-status";
import { resolveLegalDossierContext } from "@/lib/legal-context";
import { getSiteUrl } from "@/lib/site-url";
import { slugifyLabel } from "@/lib/slugs";
import { BreakAgentLinks } from "@/components/BreakAgentLinks";
import { PrintButton } from "@/components/PrintButton";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { RegimeBadge } from "@/components/RegimeBadge";
import { ReportMistakeBox } from "@/components/ReportMistakeBox";
import { SaveBreakButton } from "@/components/SaveBreakButton";

export const revalidate = 900;

export async function generateStaticParams() {
  return loadAllBreaks().map((b) => ({ slug: b.slug }));
}

function formatRegimeSummary(regime: string): string {
  switch (regime) {
    case "either":
      return "Both Old & New Regimes";
    case "new":
      return "New Regime (Default)";
    case "old":
      return "Old Regime only (₹0 in New)";
    case "special_rules":
      return "Special rate / rules apply";
    default:
      return "Compare Old vs. New Regime";
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getBreakBySlug(slug);
  if (!item) return { title: "Tax break not found" };
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/breaks/${item.slug}` },
    openGraph: {
      title: item.title,
      description: item.summary,
      url: `/breaks/${item.slug}`,
      type: "article",
    },
  };
}

export default async function BreakDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getBreakBySlug(slug);
  if (!item) notFound();

  const allBreaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const capGroup = item.cap_group_id
    ? capGroups.find((g) => g.id === item.cap_group_id)
    : undefined;

  const liveState = await getLiveAutomationState();
  const linkedUpdates = liveState.updates.filter((u) =>
    u.impacted_slugs.includes(item.slug)
  );
  const liveBreakAlerts = liveState.break_alerts[item.slug] ?? [];
  const activeBreakClashes = liveState.clashes.filter(
    (c) => c.status === "active" && c.impacted_slugs.includes(item.slug)
  );
  const legalContext = resolveLegalDossierContext(item);

  const hasBespokeWhenToAct = Boolean(
    item.when_to_act &&
      !item.when_to_act
        .trim()
        .startsWith("Apply during Tax Year 2026–27 or verify while preparing")
  );
  const bespokeWarnings = item.watch_out_for.filter(
    (w) =>
      !w
        .trim()
        .startsWith("Verify Form 130 / Form 16, AIS (Form 168), and supporting receipts")
  );
  const hasGenericVerificationNote =
    bespokeWarnings.length < item.watch_out_for.length;
  const triageConfigured = isGitHubTriageConfigured();
  const githubRepo = getPublicGitHubRepo();

  const related = allBreaks
    .filter(
      (b) =>
        b.slug !== item.slug &&
        (b.cap_group_id === item.cap_group_id && item.cap_group_id !== null
          ? true
          : b.topics.some((t) => item.topics.includes(t)))
    )
    .slice(0, 4);

  const siteUrl = getSiteUrl();

  const breakJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tax breaks", item: `${siteUrl}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: item.topics[0],
            item: `${siteUrl}/topics/${slugifyLabel(item.topics[0])}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: item.title,
            item: `${siteUrl}/breaks/${item.slug}`,
          },
        ],
      },
      {
        "@type": "Article",
        headline: `${item.title} (${item.act_2025_section})`,
        description: item.summary,
        dateModified: item.last_verified ?? "2026-12-12",
        inLanguage: "en-IN",
        mainEntityOfPage: `${siteUrl}/breaks/${item.slug}`,
        citation: item.official_source_url,
        publisher: {
          "@type": "Organization",
          name: "TaxBreaks.in",
          url: siteUrl,
        },
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breakJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PrintLetterhead subtitle={`${item.title} (${item.act_2025_section})`} />

      <nav aria-label="Breadcrumb" className="no-print text-xs text-[#57534e] mb-4 flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-[#1c1917] underline underline-offset-4">
          Tax breaks
        </Link>
        <span>/</span>
        <Link
          href={`/topics/${slugifyLabel(item.topics[0])}`}
          className="hover:text-[#1c1917] underline underline-offset-4"
        >
          {item.topics[0]}
        </Link>
        <span>/</span>
        <span className="text-[#1c1917] font-medium">{item.act_2025_section}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Statutory Dossier */}
        <article className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <RegimeBadge regime={item.regime} />
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-medium">
              {item.kind.replace("_", " ")}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            {item.title}
          </h1>
          <p className="text-base text-slate-600 mt-3 leading-relaxed">
            {item.summary}
          </p>

          {/* Above-the-fold Quick Answer Card (mobile + desktop parity) */}
          <div className="mt-6 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              <div className="pt-1 sm:pt-0 sm:pr-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Max limit / relief
                </p>
                <p className="text-sm font-bold text-slate-900 mt-1 tabular-nums">
                  {item.amount_label}
                </p>
                {item.max_tax_savings_top_slab_inr !== null && (
                  <p className="text-xs font-bold text-emerald-700 mt-0.5 tabular-nums">
                    Saves up to {formatInr(item.max_tax_savings_top_slab_inr)}/yr
                  </p>
                )}
              </div>

              <div className="pt-3 sm:pt-0 sm:px-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Works under
                </p>
                <p
                  className={`text-sm font-bold mt-1 ${
                    item.regime === "old" ? "text-amber-700" : "text-slate-900"
                  }`}
                >
                  {formatRegimeSummary(item.regime)}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {item.entity_types.slice(0, 2).join(", ")}
                </p>
              </div>

              <div className="pt-3 sm:pt-0 sm:pl-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Last date
                </p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {formatDeadlineSummary(item.deadline_code)}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Claimed by:{" "}
                  {item.done_by === "you"
                    ? "Taxpayer in ITR"
                    : item.done_by.replace(/_/g, " ")}
                </p>
              </div>
            </div>

            <div className="no-print pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <SaveBreakButton slug={item.slug} />
                <PrintButton label="Print guide" />
              </div>

              <Link
                href={item.calculator_anchor ?? "/compare"}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shadow-xs"
              >
                <Calculator className="w-3.5 h-3.5 shrink-0" />
                <span>{legalContext.tools[0]?.label ?? "Check your savings"}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          {(activeBreakClashes.length > 0 || liveBreakAlerts.length > 0) && (
            <div className="mt-5 space-y-2.5">
              {activeBreakClashes.map((clash) => (
                <div
                  key={clash.id}
                  className="bg-[#fef2f2] border border-[#fecaca] rounded-lg p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#991b1b]">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Active Source Clash / Rule Review ({formatIndiaDate(clash.detected_at)})
                    </span>
                    <Link
                      href="/updates"
                      className="text-[11px] font-medium text-[#991b1b] underline"
                    >
                      Inspect live tracker →
                    </Link>
                  </div>
                  <p className="text-sm font-semibold text-[#1c1917]">{clash.title}</p>
                  <p className="text-xs text-[#57534e] leading-relaxed">{clash.summary}</p>
                </div>
              ))}

              {liveBreakAlerts.slice(0, 2).map((alert) => (
                <div
                  key={`${alert.reference_no}-${alert.published_date}`}
                  className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#92400e]">
                      <RefreshCw className="w-3.5 h-3.5" />
                      Recent Official Update · {formatIndiaDate(alert.published_date)}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#fde68a] text-[#78350f]">
                      {alert.analysis_engine === "ai-gateway"
                        ? "AI + Official PDF"
                        : "Official PDF Extracted"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#1c1917]">{alert.headline}</p>
                  {alert.verbatim_quote && (
                    <blockquote className="text-xs text-[#78350f] border-l-2 border-[#f59e0b] pl-2.5 italic">
                      &ldquo;{alert.verbatim_quote}&rdquo;
                    </blockquote>
                  )}
                  <a
                    href={alert.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#a83226] hover:underline"
                  >
                    Read primary notice ({alert.reference_no})
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          )}

          {capGroup && (
            <div className="mt-5 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-amber-900">
                  Shared limit: {capGroup.label} (₹
                  {capGroup.shared_limit_inr.toLocaleString("en-IN")})
                </p>
                <p className="text-amber-800 text-xs mt-1">{capGroup.explanation}</p>
              </div>
            </div>
          )}

          {item.worked_example && (
            <section className="mt-5 bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Real ₹ example</span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                {item.worked_example}
              </p>
            </section>
          )}

          {/* Top 3 Crisp Qualification Checkmarks */}
          <div className="mt-6 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Can you claim this? (Quick check)
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              {item.who_qualifies.slice(0, 3).map((q) => (
                <li key={q} className="flex items-start gap-2.5">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Single Collapsed Guide & Warnings Drawer */}
          <div className="mt-4">
            <details className="bg-white border border-slate-200/80 rounded-2xl group shadow-xs">
              <summary className="px-5 py-4 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-slate-50/70 rounded-2xl">
                <span className="text-sm font-bold text-slate-900">
                  How to claim, proofs &amp; mistakes to avoid ({item.how_to_claim.length} steps)
                </span>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                {item.who_qualifies.length > 3 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      More eligibility conditions
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {item.who_qualifies.slice(3).map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    How to claim &amp; keep proofs
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    {item.how_to_claim.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {hasGenericVerificationNote && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 mt-2">
                      <strong>Proof tip:</strong> Match figures with Form 16 / 130, AIS (Form 168), and bank receipts before filing.
                    </p>
                  )}
                </div>

                {(hasBespokeWhenToAct || bespokeWarnings.length > 0) && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                      Deadlines &amp; mistakes to avoid
                    </p>
                    {hasBespokeWhenToAct && item.when_to_act && (
                      <p className="text-sm text-slate-700 leading-relaxed">
                        <strong>Timing:</strong> {item.when_to_act}
                      </p>
                    )}
                    {bespokeWarnings.length > 0 && (
                      <ul className="list-disc pl-5 space-y-1 text-sm text-rose-800">
                        {bespokeWarnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </details>
          </div>

          {/* Progressive Statutory Reference Hub: Calculators + Collapsed Legal Citations */}
          <section
            aria-label="Tools and Legal Reference Dossier"
            className="mt-6 space-y-3"
          >
            {/* Compact Interactive Calculators & Tools Strip */}
            <div className="no-print bg-white border border-slate-200/80 rounded-2xl p-4 space-y-2.5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Wrench className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Calculators for this rule</span>
                </div>
                <Link
                  href="/updates"
                  className="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap shrink-0"
                >
                  Live CBDT updates →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {legalContext.tools.map((t) => (
                  <Link
                    key={t.href + t.label}
                    href={t.href}
                    title={t.description}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-white text-xs font-semibold text-slate-800 transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{t.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Accordion 0: Bare Act Citations & Official GoI Primary Sources (collapsed for clean reading) */}
            <details className="bg-white border border-slate-200/80 rounded-2xl group shadow-xs">
              <summary className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-[#faf7f2] rounded-lg">
                <span className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
                  <Scale className="w-3.5 h-3.5 text-[#a83226] shrink-0" />
                  <span>
                    Official Law &amp; Government Sources ({item.act_2025_section}
                    {item.act_1961_section ? ` / ${item.act_1961_section}` : ""})
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  {item.last_verified ? (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#166534] font-medium normal-case tabular-nums">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified {formatIndiaDate(item.last_verified)}
                    </span>
                  ) : (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#166534] font-medium normal-case tabular-nums">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4 text-[#57534e] transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <div className="px-4 pb-4 pt-3 border-t border-[#f3ede2] space-y-2.5">
                <p className="text-xs text-[#57534e]">
                  <strong>Income-tax Act, 2025:</strong> {item.act_2025_section}
                  {item.act_1961_section ? ` · Earlier 1961 Act: ${item.act_1961_section}` : ""}
                </p>
                <div className="divide-y divide-[#f3ede2]">
                  {(item.sources && item.sources.length > 0
                    ? item.sources
                    : [
                        {
                          title: `${item.act_2025_section} — Official Text`,
                          url: item.official_source_url,
                          authority: "Gazette of India" as const,
                          doc_type: "Bare Act" as const,
                        },
                      ]
                  ).map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 flex items-center justify-between gap-3 group"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#1c1917] group-hover:text-[#a83226] group-hover:underline">
                          {src.title}
                        </p>
                        <p className="text-[11px] text-[#57534e]">
                          {src.authority} · {src.doc_type}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#a83226] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </details>

            {/* Accordion 1: FY 2026-27 Changes & CBDT Circulars */}
            {(
              legalContext.fy2026Changes.length > 0 ||
              legalContext.circularGuidance.length > 0 ||
              linkedUpdates.length > 0
            ) && (
              <details className="bg-white border border-[#e4dccf] rounded-lg group">
                <summary className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-[#faf7f2] rounded-lg">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
                    <RefreshCw className="w-3.5 h-3.5 text-[#a83226] shrink-0" />
                    <span>
                      What changed in FY 2026–27 &amp; CBDT Circulars
                      {linkedUpdates.length > 0 ? ` (${linkedUpdates.length} recent)` : ""}
                    </span>
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#57534e] shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 pt-2 border-t border-[#f3ede2] space-y-3 text-sm text-[#1c1917]">
                  <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">
                    {legalContext.fy2026Changes.map((chg) => (
                      <li key={chg}>{chg}</li>
                    ))}
                    {legalContext.circularGuidance.map((cg) => (
                      <li key={cg}>{cg}</li>
                    ))}
                  </ul>
                  {linkedUpdates.length > 0 && (
                    <div className="pt-2 border-t border-[#f3ede2] divide-y divide-[#f3ede2]">
                      {linkedUpdates.map((u) => (
                        <div key={u.id} className="py-2 text-xs space-y-1">
                          <div>
                            <span className="font-semibold text-[#1c1917] tabular-nums">
                              {formatIndiaDate(u.published_date)}
                            </span>{" "}
                            ·{" "}
                            <a
                              href={u.pdf_url || u.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-[#a83226] hover:underline"
                            >
                              {u.title}
                            </a>
                          </div>
                          {u.verbatim_quote && (
                            <p className="text-[11px] text-[#57534e] italic">
                              &ldquo;{u.verbatim_quote}&rdquo;
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            )}

            {/* Accordion 2: Allied Laws & Settled Judicial Principles */}
            {(
              legalContext.relatedLaws.length > 0 ||
              legalContext.judicialPrinciples.length > 0
            ) && (
              <details className="bg-white border border-[#e4dccf] rounded-lg group">
                <summary className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-[#faf7f2] rounded-lg">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1c1917]">
                    <Gavel className="w-3.5 h-3.5 text-[#a83226] shrink-0" />
                    <span>Allied Laws, Rules &amp; Settled Judicial Principles</span>
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#57534e] shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 pt-2 border-t border-[#f3ede2] space-y-3 text-sm text-[#1c1917]">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#57534e] mb-1">
                      <Landmark className="w-3 h-3 text-[#a83226]" />
                      Relevant Rules &amp; Allied Statutes
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">
                      {legalContext.relatedLaws.map((law) => (
                        <li key={law}>{law}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-[#f3ede2]">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#57534e] mb-1">
                      <Gavel className="w-3 h-3 text-[#a83226]" />
                      Settled Judicial Principles
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">
                      {legalContext.judicialPrinciples.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            )}
          </section>
        </article>

        {/* At a Glance Sidebar (Desktop executive box + AI & Mistake tools on all screens) */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="hidden lg:block bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#57534e]">
                At a glance
              </h2>
              <div className="no-print flex items-center gap-1.5">
                <PrintButton label="Print" />
                <SaveBreakButton slug={item.slug} />
              </div>
            </div>

            <dl className="divide-y divide-[#f3ede2] text-sm">
              <div className="py-2.5">
                <dt className="text-xs text-[#57534e]">Amount or treatment</dt>
                <dd className="font-semibold text-[#1c1917] mt-0.5">
                  {item.amount_label}
                </dd>
              </div>
              {item.max_tax_savings_top_slab_inr !== null && (
                <div className="py-2.5">
                  <dt className="text-xs text-[#57534e]">Max annual savings (30% + cess)</dt>
                  <dd className="font-semibold text-[#a83226] tabular-nums mt-0.5">
                    Up to {formatInr(item.max_tax_savings_top_slab_inr)}
                  </dd>
                </div>
              )}
              <div className="py-2.5">
                <dt className="text-xs text-[#57534e]">Income-tax Act, 2025</dt>
                <dd className="font-medium text-[#1c1917] mt-0.5">
                  {item.act_2025_section}
                </dd>
              </div>
              {item.act_1961_section && (
                <div className="py-2.5">
                  <dt className="text-xs text-[#57534e]">Earlier 1961 Act reference</dt>
                  <dd className="font-medium text-[#1c1917] mt-0.5">
                    {item.act_1961_section}
                  </dd>
                </div>
              )}
              {item.itr_forms && item.itr_forms.length > 0 && (
                <div className="py-2.5">
                  <dt className="text-xs text-[#57534e]">Applicable ITR forms</dt>
                  <dd className="font-medium text-[#1c1917] mt-0.5">
                    {item.itr_forms.join(", ")}
                  </dd>
                </div>
              )}
              {item.compliance_forms && item.compliance_forms.length > 0 && (
                <div className="py-2.5">
                  <dt className="text-xs text-[#57534e]">Supporting / election forms</dt>
                  <dd className="font-medium text-[#1c1917] mt-0.5">
                    {item.compliance_forms.join(", ")}
                  </dd>
                </div>
              )}
              <div className="py-2.5">
                <dt className="text-xs text-[#57534e]">Eligible entities</dt>
                <dd className="font-medium text-[#1c1917] mt-0.5">
                  {item.entity_types.join(", ")}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#57534e]">Handled by</dt>
                <dd className="font-medium text-[#1c1917] capitalize mt-0.5">
                  {item.done_by.replace(/_/g, " ")}
                </dd>
              </div>
            </dl>
            {item.calculator_anchor && (
              <div className="no-print pt-3 border-t border-[#f3ede2]">
                <Link
                  href={item.calculator_anchor}
                  className="w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-[#141413] text-white text-xs font-medium hover:bg-[#2a2a28]"
                >
                  <span className="inline-flex items-center gap-2 text-left leading-snug">
                    <Calculator className="w-3.5 h-3.5 shrink-0" />
                    <span>{legalContext.tools[0]?.label ?? "Calculate yours"}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0">→</span>
                </Link>
              </div>
            )}
          </div>

          <div className="no-print space-y-4">
            <BreakAgentLinks
              slug={item.slug}
              fallbackOrigin={siteUrl}
              recommendedSkillSlug={legalContext.recommendedSkillSlug}
              recommendedSkillTitle={legalContext.recommendedSkillTitle}
            />
            <ReportMistakeBox
              slug={item.slug}
              triageConfigured={triageConfigured}
              githubRepo={githubRepo}
            />
          </div>
        </aside>
      </div>

      {/* Related Breaks */}
      {related.length > 0 && (
        <section className="mt-12 pt-8 border-t border-[#e4dccf]">
          <h2 className="font-serif-display text-2xl font-medium text-[#1c1917] mb-4">
            Related tax breaks
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/breaks/${r.slug}`}
                className="bg-white border border-[#e4dccf] rounded-lg p-4 hover:border-[#a83226] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <RegimeBadge regime={r.regime} />
                  <span className="text-[11px] text-[#57534e]">
                    {r.act_2025_section}
                  </span>
                </div>
                <p className="font-serif-display text-lg font-medium text-[#1c1917]">
                  {r.title}
                </p>
                <p className="text-xs text-[#57534e] mt-1">{r.amount_label}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
