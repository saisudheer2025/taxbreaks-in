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
  title: "My Tax-Saver Checklist & Cap Check",
  description:
    "Track tax breaks you plan to claim this year, check overlapping 80C/80D shared limits, share on WhatsApp, or export .ics deadline reminders.",
  alternates: { canonical: "/saved" },
};

export default function SavedPage() {
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const deadlines = loadCalendarDeadlines();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <PrintLetterhead subtitle="My Tax-Saver Checklist & Shared-Cap Check (FY 2026–27)" />

      <div className="no-print mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
            Personal Tax Plan · 100% On Your Device
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            My Tax-Saver Checklist
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Keep track of breaks you want to claim this year. We warn you automatically if two items share the same statutory limit (like ₹1.5L 80C).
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
