import { loadAllBreaks } from "@/lib/content";
import { ActCrosswalkClient } from "@/components/ActCrosswalkClient";
import { PrintLetterhead } from "@/components/PrintLetterhead";

export const metadata = {
  title: "Income-tax Act 1961 ↔ 2025 Section Crosswalk",
  description:
    "Bidirectional statutory section mapper between the Income-tax Act, 1961 and Income-tax Act, 2025 with ITR schedules, compliance forms, and official Gazette links.",
  alternates: { canonical: "/crosswalk" },
};

export default function CrosswalkPage() {
  const breaks = loadAllBreaks();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <PrintLetterhead subtitle="Income-tax Act, 1961 ↔ 2025 Section Crosswalk" />

      <div className="no-print">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
          Statutory Crosswalk · Tax Year 2026–27
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Income-tax Act 1961 ↔ 2025 Crosswalk
        </h1>
        <p className="text-sm sm:text-base text-[#57534e] mt-2 max-w-3xl">
          Search across all {breaks.length} mapped provisions by legacy 1961 sections (like <code className="px-1 bg-[#efece4] rounded text-xs">80C</code>, <code className="px-1 bg-[#efece4] rounded text-xs">44ADA</code>, <code className="px-1 bg-[#efece4] rounded text-xs">87A</code>) or renumbered 2025 Act sections—with direct primary Gazette links and optional illustrations.
        </p>
      </div>

      <ActCrosswalkClient breaks={breaks} />
    </div>
  );
}
