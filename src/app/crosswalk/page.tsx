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
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          1961 ↔ 2025 Section Map
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Look up any old 1961 section (like 80C, 44ADA, 87A) to see its new 2025 Act number.
        </p>
      </div>

      <ActCrosswalkClient breaks={breaks} />
    </div>
  );
}
