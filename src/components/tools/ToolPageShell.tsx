import Link from "next/link";
import { ArrowRight, Calculator, ExternalLink, Sparkles } from "lucide-react";
import { getSiteUrl } from "@/lib/site-url";

export interface RelatedToolLink {
  href: string;
  label: string;
  tag: string;
}

const OTHER_TOOLS: RelatedToolLink[] = [
  { href: "/compare", label: "Old vs. New Regime", tag: "Core" },
  { href: "/tools/layoff-gratuity", label: "Layoff, Gratuity & Leave", tag: "Exit" },
  { href: "/tools/advance-tax", label: "Advance Tax & 234B/C", tag: "Quarterly" },
  { href: "/tools/capital-loss", label: "Capital Gains & Loss Set-Off", tag: "Equity" },
  { href: "/tools/tds-rates", label: "TDS Rates (Sec 393)", tag: "Matrix" },
  { href: "/tools/rent-80gg", label: "Rent u/s 134 (80GG) & HRA", tag: "Renters" },
  { href: "/tools/residency", label: "NRI / RNOR Residency (Sec 6)", tag: "Abroad" },
  { href: "/tools/msme", label: "MSME 37(2)(g) / 43B(h) Auditor", tag: "Bulk" },
  { href: "/tools/business", label: "MSME 43B(h), LLP & 115BAA", tag: "Business" },
  { href: "/tools/donations-80g", label: "Donations u/s 133 (80G)", tag: "Giving" },
];

export function ToolPageShell({
  slugPath,
  eyebrow,
  title,
  description,
  statuteLabel,
  sourceUrl,
  skillSlug,
  children,
}: {
  slugPath: string;
  eyebrow: string;
  title: string;
  description: string;
  statuteLabel: string;
  sourceUrl: string;
  skillSlug?: string;
  children: React.ReactNode;
}) {
  const siteUrl = getSiteUrl();
  const appJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: title, item: `${siteUrl}${slugPath}` },
        ],
      },
      {
        "@type": "WebApplication",
        name: `${title} — TaxBreaks.in`,
        url: `${siteUrl}${slugPath}`,
        description,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(appJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="space-y-1.5">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-1.5">
          <Link href="/" className="hover:text-slate-900">
            Home
          </Link>
          <span>/</span>
          <Link href="/tools" className="hover:text-slate-900">
            Tools
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-medium truncate">{eyebrow}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {eyebrow} · FY 2026–27
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-0.5">
              {title}
            </h1>
          </div>

          <Link
            href="/compare"
            className="no-print inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition-colors whitespace-nowrap"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-600" />
            <span>Full Regime Check</span>
          </Link>
        </div>

        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>

      {children}

      {/* Compact Official Rule & AI pill bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs">
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline"
        >
          <span>Official rule: {statuteLabel}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
        {skillSlug && (
          <Link
            href={`/skills?highlight=${skillSlug}`}
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Download AI Skill (.zip)</span>
          </Link>
        )}
      </div>

      <section className="no-print pt-6 border-t border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Other FY 2026–27 calculators
          </h2>
          <Link href="/tools" className="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap">
            All tools →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {OTHER_TOOLS.filter((t) => t.href !== slugPath).map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="bg-white border border-slate-200 rounded-xl p-3 hover:border-emerald-500 transition-colors flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t.tag}
                </p>
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {t.label}
                </p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
