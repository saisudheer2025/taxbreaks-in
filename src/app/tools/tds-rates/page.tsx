import type { Metadata } from "next";
import { TdsRatesTool } from "@/components/tools/TdsRatesTool";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "FY 2026–27 TDS Rates Chart & Deduction Estimator (Sec 393 / 194-Series)",
  description:
    "Updated Indian TDS rates and thresholds for Tax Year 2026–27 under Section 393 (legacy 194A, 194C, 194H, 194I, 194IB, 194IA, 194J) with live invoice deduction estimator.",
  alternates: { canonical: "/tools/tds-rates" },
};

export default function TdsRatesToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/tds-rates"
      eyebrow="Section 393 TDS Matrix"
      title="TDS Rates & Invoice Deduction Estimator"
      description="Look up FY 2026–27 resident TDS rates and higher thresholds consolidated under Section 393, and compute exact rupee TDS on professional fees, contractor bills, rent, or property."
      statuteLabel="Income-tax Act, 2025 Sec 393"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=408"
      skillSlug="taxcode-business-and-nri-tax"
    >
      <TdsRatesTool />
    </ToolPageShell>
  );
}
