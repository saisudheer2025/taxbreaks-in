import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BookOpen,
  Calculator,
  CalendarClock,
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
import { formatIndiaDate, formatInr } from "@/lib/format";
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
      title: `${item.title} (${item.act_2025_section})`,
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

  const simpleTakeawayText = legalContext.simpleTakeaway.trim();
  const showSimpleTakeaway = Boolean(
    simpleTakeawayText &&
      simpleTakeawayText.toLowerCase() !== item.summary.trim().toLowerCase() &&
      !/^applies under\b/i.test(simpleTakeawayText)
  );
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
            <span className="text-xs px-2 py-0.5 rounded bg-[#f3ede2] border border-[#e4dccf] text-[#57534e]">
              {item.kind.replace("_", " ")}
            </span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917] leading-tight">
            {item.title}
          </h1>
          <p className="text-base text-[#57534e] mt-3 leading-relaxed">
            {item.summary}
          </p>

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

          {showSimpleTakeaway && (
            <div className="mt-5 bg-[#faf7f2] border border-[#e4dccf] rounded-lg p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534e] mb-1">
                Simple breakdown
              </p>
              <p className="text-sm text-[#1c1917] leading-relaxed">
                {simpleTakeawayText}
              </p>
            </div>
          )}

          {capGroup && (
            <div className="mt-6 bg-[#fffbeb] border border-[#fde68a] rounded-lg p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#92400e] shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-[#92400e]">
                  Shared statutory cap: {capGroup.label} (₹
                  {capGroup.shared_limit_inr.toLocaleString("en-IN")})
                </p>
                <p className="text-[#78350f] mt-1">{capGroup.explanation}</p>
              </div>
            </div>
          )}

          {item.worked_example && (
            <section className="mt-6 bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#166534] mb-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Worked illustration</span>
              </div>
              <p className="text-sm text-[#1c1917] leading-relaxed">
                {item.worked_example}
              </p>
            </section>
          )}

          <section className="mt-8">
            <h2 className="font-serif-display text-2xl font-medium text-[#1c1917] mb-3">
              Who qualifies
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-[#1c1917] leading-relaxed">
              {item.who_qualifies.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="font-serif-display text-2xl font-medium text-[#1c1917] mb-3">
              How to claim it
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-[#1c1917] leading-relaxed">
              {item.how_to_claim.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {hasBespokeWhenToAct && item.when_to_act && (
            <section className="mt-8 bg-white border border-[#e4dccf] rounded-lg p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e] mb-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-[#a83226]" />
                <span>When to act & deadlines</span>
              </div>
              <p className="text-sm text-[#1c1917] leading-relaxed">
                {item.when_to_act}
              </p>
            </section>
          )}

          <section className="mt-8 bg-white border border-[#e4dccf] rounded-lg p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
                <Scale className="w-3.5 h-3.5 text-[#a83226]" />
                <span>Statutory Authority & Official Primary Sources</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#166534] font-medium tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified {formatIndiaDate(item.last_verified ?? "2026-12-12")}
              </span>
            </div>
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
            {hasGenericVerificationNote && (
              <p className="text-[11px] text-[#57534e] pt-1">
                Filing check: Reconcile Form 130 / Form 16, AIS (Form 168), and supporting receipts before claiming.
              </p>
            )}
          </section>

          {bespokeWarnings.length > 0 && (
            <section className="mt-6 bg-[#fdf2f0] border border-[#f5c6c0] rounded-lg p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#a83226] mb-2">
                Watch out for
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#1c1917]">
                {bespokeWarnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Progressive Statutory Reference Hub: Tools Strip + Collapsible Legal Dossier */}
          <section
            aria-label="Tools and Legal Reference Dossier"
            className="mt-8 space-y-3"
          >
            {/* Compact Interactive Calculators & Tools Strip */}
            <div className="no-print bg-white border border-[#e4dccf] rounded-lg p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
                  <Wrench className="w-3.5 h-3.5 text-[#a83226]" />
                  <span>Calculators &amp; Tools for This Provision</span>
                </div>
                <Link
                  href="/updates"
                  className="text-xs font-medium text-[#a83226] hover:underline whitespace-nowrap shrink-0"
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#e4dccf] bg-[#faf7f2] hover:border-[#a83226] hover:bg-white text-xs font-medium text-[#1c1917] transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5 text-[#a83226] shrink-0" />
                    <span>{t.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Accordion 1: FY 2026-27 Changes & CBDT Circulars */}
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

            {/* Accordion 2: Allied Laws & Settled Judicial Principles */}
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
          </section>
        </article>

        {/* At a Glance Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#e4dccf] rounded-lg p-5">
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
