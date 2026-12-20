import Link from "next/link";
import { FeatureRequestForm } from "@/components/FeatureRequestForm";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { RegimeComparatorClient } from "@/components/RegimeComparatorClient";
import { getPublicGitHubRepo, isGitHubTriageConfigured } from "@/lib/env-status";
import { buildPageMetadata } from "@/lib/metadata";
import { getSiteUrl } from "@/lib/site-url";

export const metadata = buildPageMetadata({
  title: "Compare Old vs. New Tax Regime (FY 2026–27)",
  description:
    "Private Old vs. New Tax Regime calculator for FY 2026–27 covering salary, HRA, 44AD/44ADA presumptive income, equity capital gains, and Section 156 (87A) rebate.",
  path: "/compare",
});

export default function ComparePage() {
  const siteUrl = getSiteUrl();
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "TaxBreaks.in Old vs. New Tax Regime Calculator (FY 2026–27)",
    url: `${siteUrl}/compare`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(appJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PrintLetterhead subtitle="Old vs. New Tax Regime Computation (FY 2026–27)" />

      <div className="no-print mb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Old vs. New Regime Calculator
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          3 quick steps—or drop your Form 16 PDF. Zero AI, 100% private on your device.{" "}
          <Link href="/privacy" className="font-medium text-emerald-700 hover:underline whitespace-nowrap">
            Trust &amp; Privacy →
          </Link>
        </p>
      </div>

      <RegimeComparatorClient />

      <div className="mt-10">
        <FeatureRequestForm
          defaultKind="calculator"
          triageConfigured={isGitHubTriageConfigured()}
          githubRepo={getPublicGitHubRepo()}
        />
      </div>
    </div>
  );
}
