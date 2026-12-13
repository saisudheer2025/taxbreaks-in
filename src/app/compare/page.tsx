import { FeatureRequestForm } from "@/components/FeatureRequestForm";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { RegimeComparatorClient } from "@/components/RegimeComparatorClient";
import { getPublicGitHubRepo, isGitHubTriageConfigured } from "@/lib/env-status";

export const metadata = {
  title: "Compare Old vs. New Tax Regime (FY 2026–27)",
  description:
    "Private Old vs. New Tax Regime calculator for FY 2026–27 covering salary, HRA, 44AD/44ADA presumptive income, equity capital gains, and Section 156 (87A) rebate.",
};

export default function ComparePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      <PrintLetterhead subtitle="Old vs. New Tax Regime Computation (FY 2026–27)" />

      <div className="no-print mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
          Personal & Business Estimator · FY 2026–27
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Compare Old vs. New Tax Regime
        </h1>
        <p className="text-sm sm:text-base text-[#57534e] mt-2 max-w-3xl">
          Includes ₹75,000 vs. ₹50,000 standard deduction, Section 156 (87A) rebate & marginal relief, HRA, Section 58 (44AD/44ADA), equity STCG/LTCG, and business entity calculators.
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
