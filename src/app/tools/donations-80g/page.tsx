import type { Metadata } from "next";
import { Donation80GCalculator } from "@/components/tools/Donation80GCalculator";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Section 133 (80G) Donation Deduction Calculator (FY 2026–27)",
  description:
    "Calculate eligible Old-Regime charity donation deductions under Section 133 (80G), applying the 10% Adjusted Gross Total Income qualifying limit and 50%/100% category rates.",
  alternates: { canonical: "/tools/donations-80g" },
};

export default function Donations80GToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/donations-80g"
      eyebrow="Section 133 (80G)"
      title="Charitable Donation Deduction Calculator (80G)"
      description="Check the 10% Adjusted Gross Total Income ceiling, 50% vs. 100% institution categories, and the strict ₹2,000 cash disallowance limit in the Old Regime."
      statuteLabel="Income-tax Act, 2025 Sec 133"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=168"
      skillSlug="taxcode-deductions-pools"
    >
      <Donation80GCalculator />
    </ToolPageShell>
  );
}
