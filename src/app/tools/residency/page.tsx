import type { Metadata } from "next";
import { ResidencySec6Calculator } from "@/components/tools/ResidencySec6Calculator";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "NRI / RNOR / ROR Residential Status Checker (Sec 6, FY 2026–27)",
  description:
    "Determine Indian tax residency (ROR, RNOR, or NRI) under Section 6 of the Income-tax Act, 2025 including the 120-day ₹15L rule and Sec 6(7) Deemed Resident test.",
  alternates: { canonical: "/tools/residency" },
};

export default function ResidencyToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/residency"
      eyebrow="Section 6 Residential Status"
      title="NRI / RNOR / ROR Residency Determiner"
      description="Test whether your physical days in India during FY 2026–27 and the prior 4–10 years qualify you as Non-Resident (NRI), RNOR, or Ordinarily Resident (ROR)."
      statuteLabel="Income-tax Act, 2025 Sec 6 (p. 24)"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=24"
      skillSlug="taxcode-nri-rnor-dtaa"
    >
      <ResidencySec6Calculator />
    </ToolPageShell>
  );
}
