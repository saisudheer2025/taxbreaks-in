import { CalendarDays, Download } from "lucide-react";
import { loadCalendarDeadlines } from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { isReminderEmailConfigured } from "@/lib/env-status";
import { getTodayIstIso } from "@/lib/site-url";
import { ReminderSignupForm } from "@/components/ReminderSignupForm";

export const revalidate = 3600;

export const metadata = {
  title: "India Tax Calendar (FY 2026–27)",
  description:
    "Chronological advance tax, investment cutoff, and ITR filing dates for Indian Tax Year 2026–27 with downloadable .ics calendar.",
  alternates: { canonical: "/calendar" },
};

export default function CalendarPage() {
  const deadlines = loadCalendarDeadlines();
  const todayIso = getTodayIstIso();
  const nextId =
    deadlines.find((d) => d.date >= todayIso)?.id ?? deadlines[0]?.id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            FY 2026–27 Statutory Schedule
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
            Tax calendar & deadlines
          </h1>
          <p className="text-sm text-[#57534e] mt-2">
            Key advance tax instalments, employer proof windows, and ITR filing dates under the Income-tax Act, 2025.
          </p>
        </div>

        <a
          href="/tax-calendar-2026-27.ics"
          download="tax-calendar-2026-27.ics"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2] shrink-0"
        >
          <Download className="w-4 h-4" />
          Download .ics calendar
        </a>
      </div>

      <ReminderSignupForm emailConfigured={isReminderEmailConfigured()} />

      <div className="bg-white border border-[#e4dccf] rounded-lg divide-y divide-[#e4dccf]">
        {deadlines.map((d) => {
          const isNext = d.id === nextId;
          const isPast = d.date < todayIso;
          return (
            <article
              key={d.id}
              id={d.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-start gap-4 ${
                isNext ? "bg-[#fdf2f0]/60" : isPast ? "opacity-65" : ""
              }`}
            >
              <div className="sm:w-36 shrink-0">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1c1917] tabular-nums">
                  <CalendarDays className="w-4 h-4 text-[#a83226]" />
                  <span>{formatIndiaDate(d.date)}</span>
                </div>
                {isNext && (
                  <span className="block mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#a83226]">
                    Next scheduled
                  </span>
                )}
              </div>

              <div className="flex-1">
                <h2 className="font-medium text-[#1c1917] text-base">
                  {d.title}
                </h2>
                <p className="text-sm text-[#57534e] mt-1 leading-relaxed">
                  {d.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {d.personas.map((p) => (
                    <span
                      key={p}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#f3ede2] text-[#57534e]"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
