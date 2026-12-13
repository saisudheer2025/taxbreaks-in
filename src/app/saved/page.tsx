import { Suspense } from "react";
import {
  loadAllBreaks,
  loadCalendarDeadlines,
  loadCapGroups,
} from "@/lib/content";
import { PrintButton } from "@/components/PrintButton";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { SavedListClient } from "@/components/SavedListClient";

export const metadata = {
  title: "Saved Tax Breaks & Shared-Cap Check",
  description:
    "Review your locally saved Indian tax breaks, detect overlapping 80C/80D shared statutory caps, export .ics calendar reminders, or sync across devices.",
  alternates: { canonical: "/saved" },
};

export default function SavedPage() {
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const deadlines = loadCalendarDeadlines();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <PrintLetterhead subtitle="Saved Tax Breaks & Shared-Cap Checklist (FY 2026–27)" />

      <div className="no-print mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
            Your Checklist
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
            Saved tax breaks & cap check
          </h1>
          <p className="text-sm text-[#57534e] mt-2">
            Saved on this device with automatic overlap checks across shared statutory limits (like Section 123 / 80C).
          </p>
        </div>

        <PrintButton label="Print checklist" />
      </div>

      <Suspense
        fallback={
          <div className="h-64 bg-white border border-[#e3ddd3] rounded-lg animate-pulse" />
        }
      >
        <SavedListClient
          breaks={breaks}
          capGroups={capGroups}
          deadlines={deadlines}
        />
      </Suspense>
    </div>
  );
}
