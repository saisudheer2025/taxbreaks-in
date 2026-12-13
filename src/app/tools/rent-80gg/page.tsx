import type { Metadata } from "next";
import { Rent80GGCalculator } from "@/components/tools/Rent80GGCalculator";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Rent Deduction Without HRA (Sec 134 / 80GG) & Rule 279 HRA Calculator",
  description:
    "Compute Section 134 (80GG) non-HRA rent deduction for freelancers & laid-off renters alongside 8-metro 50% HRA exemption under Notified Income-tax Rules, 2026 Rule 279.",
  alternates: { canonical: "/tools/rent-80gg" },
};

export default function Rent80GGToolPage() {
  return (
    <ToolPageShell
      slugPath="/tools/rent-80gg"
      eyebrow="Section 134 (80GG) & Rule 279 HRA"
      title="Rent Deduction & Metro HRA Calculator"
      description="Calculate ₹60,000/yr non-HRA rent relief under Section 134 (80GG) or verify 50% vs. 40% HRA across India's 8 notified metro cities under Income-tax Rules, 2026."
      statuteLabel="Notified IT Rules, 2026 Rule 279"
      sourceUrl="https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-03/En-Notified-IT-Rules-2026-20-03-2026.pdf"
      skillSlug="taxcode-house-property-80gg"
    >
      <Rent80GGCalculator />
    </ToolPageShell>
  );
}
