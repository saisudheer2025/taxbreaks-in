import type { Metadata } from "next";
import { CapitalLossCalculator } from "@/components/tools/CapitalLossCalculator";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Capital Gains Tax & Loss Set-Off Calculator (FY 2026–27)",
  description:
    "Calculate Indian listed equity STCG (20% u/s 196), LTCG (12.5% above ₹1.25L u/s 198), STCL vs LTCL intra-head loss ordering, and 8-year carry-forward eligibility.",
  alternates: { canonical: "/tools/capital-loss" },
};

export default function CapitalLossToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/capital-loss"
      eyebrow="Sections 108–112 & 196–198"
      title="Capital Gains & Loss Set-Off Calculator"
      description="Apply Indian loss-offset rules accurately (STCL offsets STCG and LTCG; LTCL offsets LTCG strictly) and calculate net 20% STCG and 12.5% LTCG tax above ₹1,25,000."
      statuteLabel="Income-tax Act, 2025 Sec 196–198"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=222"
      skillSlug="taxcode-capital-gains-rollovers"
    >
      <CapitalLossCalculator />
    </ToolPageShell>
  );
}
