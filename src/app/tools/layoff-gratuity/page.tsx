import type { Metadata } from "next";
import { LayoffGratuityCalculator } from "@/components/tools/LayoffGratuityCalculator";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Layoff Severance, Gratuity & Leave Encashment Tax Calculator (FY 2026–27)",
  description:
    "Calculate exempt vs taxable layoff severance (Sec 18), Gratuity ₹20L cap (Sec 19), Leave Encashment ₹25L cap (Sec 19 Sl. 14), Retrenchment, VRS, and <5 yr EPF contraction relief.",
  alternates: { canonical: "/tools/layoff-gratuity" },
};

export default function LayoffGratuityToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/layoff-gratuity"
      eyebrow="Sections 18–19 & Schedule XI"
      title="Layoff, Gratuity, Leave Encashment & EPF Calculator"
      description="Separate tax-free statutory exit exemptions (₹20L gratuity, ₹25L leave encashment, involuntary layoff <5 yr EPF shield) from taxable ex-gratia severance."
      statuteLabel="Income-tax Act, 2025 Sec 19 (p. 41)"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=41"
      skillSlug="taxcode-layoff-severance"
    >
      <LayoffGratuityCalculator />
    </ToolPageShell>
  );
}
