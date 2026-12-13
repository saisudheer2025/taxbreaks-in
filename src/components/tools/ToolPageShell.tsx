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
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(appJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-xs text-[#57534e] flex items-center gap-1.5">
          <Link href="/" className="underline underline-offset-4 hover:text-[#1c1917]">
            Home
          </Link>
          <span>/</span>
          <Link href="/tools" className="underline underline-offset-4 hover:text-[#1c1917]">
            Tools
          </Link>
          <span>/</span>
          <span className="text-[#1c1917] font-medium truncate">{eyebrow}</span>
        </nav>

        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] pt-1">
          {eyebrow} · FY 2026–27
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#57534e] max-w-3xl leading-relaxed">
          {description}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#c23b22] font-medium hover:underline"
          >
            <span>Primary source: {statuteLabel}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1 text-[#141413] font-medium hover:underline"
          >
            <Calculator className="w-3.5 h-3.5 text-[#c23b22]" />
            <span>Compare full Old vs. New tax</span>
          </Link>
          {skillSlug && (
            <Link
              href={`/skills?highlight=${skillSlug}`}
              className="inline-flex items-center gap-1 text-[#57534e] hover:text-[#141413] underline"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#c23b22]" />
              <span>AI Skill (.zip)</span>
            </Link>
          )}
        </div>
      </div>

      {children}

      <section className="no-print pt-6 border-t border-[#e3ddd3] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif-display text-xl font-medium text-[#141413]">
            Other focused FY 2026–27 calculators
          </h2>
          <Link href="/tools" className="text-xs font-medium text-[#c23b22] hover:underline whitespace-nowrap">
            All tools →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {OTHER_TOOLS.filter((t) => t.href !== slugPath).map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="bg-white border border-[#e3ddd3] rounded-lg p-3 hover:border-[#c23b22] transition-colors flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#57534e]">
                  {t.tag}
                </p>
                <p className="text-xs font-semibold text-[#141413] truncate">
                  {t.label}
                </p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#c23b22] shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
