import { FeatureRequestForm } from "@/components/FeatureRequestForm";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { RegimeComparatorClient } from "@/components/RegimeComparatorClient";
import { getPublicGitHubRepo, isGitHubTriageConfigured } from "@/lib/env-status";
import { getSiteUrl } from "@/lib/site-url";

export const metadata = {
  title: "Compare Old vs. New Tax Regime (FY 2026–27)",
  description:
    "Private Old vs. New Tax Regime calculator for FY 2026–27 covering salary, HRA, 44AD/44ADA presumptive income, equity capital gains, and Section 156 (87A) rebate.",
  alternates: { canonical: "/compare" },
};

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

      <div className="no-print mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
          Personal & Business Estimator · FY 2026–27
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Compare Old vs. New Tax Regime
        </h1>
        <p className="text-sm sm:text-base text-[#57534e] mt-2 max-w-3xl">
          Compare Old vs. New Regime with ₹75,000 vs. ₹50,000 standard deduction, Section 156 (87A) rebate &amp; marginal relief, HRA, Section 58 (44AD/44ADA), equity STCG/LTCG, and TDS/Advance Tax paid—100% inside your browser.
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
