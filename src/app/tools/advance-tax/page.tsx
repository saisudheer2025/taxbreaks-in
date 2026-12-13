import type { Metadata } from "next";
import { AdvanceTaxCalculator } from "@/components/tools/AdvanceTaxCalculator";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Advance Tax & 234A / 234B / 234C Interest Calculator (FY 2026–27)",
  description:
    "Compute FY 2026–27 quarterly advance tax instalments (15 Jun, 15 Sep, 15 Dec, 15 Mar), Sec 58 presumptive March option, resident 60+ exemption, and Sec 423–428 interest.",
  alternates: { canonical: "/tools/advance-tax" },
};

export default function AdvanceTaxToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/advance-tax"
      eyebrow="Sections 403–408 & 423–428"
      title="Advance Tax Schedule & Interest Calculator"
      description="Calculate your four FY 2026–27 advance tax instalments after TDS, check resident senior citizen (60+) non-business exemption, or estimate 234A/234B/234C interest."
      statuteLabel="Income-tax Act, 2025 Sec 403–428 (Gazette)"
      sourceUrl="https://egazette.gov.in/WriteReadData/2025/265620.pdf#page=421"
      skillSlug="taxcode-advance-tax-interest"
    >
      <AdvanceTaxCalculator />
    </ToolPageShell>
  );
}
