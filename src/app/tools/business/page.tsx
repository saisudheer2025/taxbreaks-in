import type { Metadata } from "next";
import { BusinessEntityCalculators } from "@/components/BusinessEntityCalculators";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "MSME 43B(h), LLP 40(b) Remuneration & Company 115BAA Calculator (FY 2026–27)",
  description:
    "Calculate MSME Udyam 15/45-day payment disallowance dates (Sec 37(2)(g)), updated LLP partner salary caps (Sec 35(e)), and 22% domestic company tax (Sec 200 / 115BAA).",
  alternates: { canonical: "/tools/business" },
};

export default function BusinessToolsPage() {
  return (
    <ToolPageShell
      slugPath="/tools/business"
      eyebrow="MSME, LLP & Corporate Tax"
      title="Business Entity Tax Calculators (LLP, MSME, OPC / Pvt Ltd)"
      description="Check Micro & Small enterprise 43B(h) payment deadlines, Section 40(b) working-partner salary ceilings (₹6L first slab), and 22% corporate regime break-evens."
      statuteLabel="Income-tax Act, 2025 Sec 35, 37 & 200"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=60"
      skillSlug="taxcode-freelancer-opc-startup"
    >
      <BusinessEntityCalculators />
    </ToolPageShell>
  );
}
