import type { Metadata } from "next";
import { MsmeAuditorClient } from "@/components/MsmeAuditorClient";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "MSME Sec 37(2)(g) / 43B(h) Pre-March-31 & 18.75% RBI Interest Auditor",
  description:
    "100% browser-local MSME vendor payment auditor for Tax Year 2026–27: 15 vs. 45-day cutoffs, S.O. 1364(E) Medium/Trader exclusion, March 31 disallowance risk, and date-split Section 16 monthly-compounded interest through RBI's Dec 4, 2026 6.25% Bank Rate.",
  alternates: { canonical: "/tools/msme" },
};

export default function MsmeAuditorPage() {
  return (
    <ToolPageShell
      slugPath="/tools/msme"
      eyebrow="MSME Audit Working Paper"
      title="MSME Section 37(2)(g) / 43B(h) & Multi-Rate RBI Interest Auditor"
      description="Upload your purchase register CSV (stays strictly inside your browser) to flag bills to pay before March 31, filter out Medium & Trader vendors, and compute exact date-split Section 16 monthly-compounded interest at 3× RBI Bank Rate."
      statuteLabel="Income-tax Act, 2025 Sec 37(2)(g) · MSMED Sec 15/16 · S.O. 1364(E)"
      sourceUrl="https://www.rbi.org.in/"
      skillSlug="taxcode-freelancer-opc-startup"
    >
      <MsmeAuditorClient />
    </ToolPageShell>
  );
}
