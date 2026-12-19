import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  Download,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { getLiveAutomationState } from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { isReminderEmailConfigured } from "@/lib/env-status";
import { getSiteUrl, getTodayIstIso } from "@/lib/site-url";
import { ReminderSignupForm } from "@/components/ReminderSignupForm";
import { buildPageMetadata } from "@/lib/metadata";

export const revalidate = 900;

export const metadata = buildPageMetadata({
  title: "India Tax Calendar (FY 2026–27)",
  description:
    "Chronological advance tax, investment cutoff, and ITR filing dates for Indian Tax Year 2026–27 with subscribable .ics calendar and 14-day/3-day reminders.",
  path: "/calendar",
});

export default async function CalendarPage() {
  const liveState = await getLiveAutomationState();
  const deadlines = liveState.deadlines;
  const lastSyncDate =
    liveState.sync_runs[0]?.completed_at.slice(0, 10) ??
    liveState.watchlist
      .map((w) => w.last_checked_at)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .pop() ??
    null;

  const deadlineClashes = liveState.clashes.filter(
    (c) =>
      c.status === "active" &&
      (c.kind === "unconfirmed_web_consensus" ||
        c.kind === "deadline_extension_conflict")
  );

  const todayIso = getTodayIstIso();
  const siteUrl = getSiteUrl();
  const webcalUrl = `${siteUrl.replace(/^https?:\/\//, "webcal://")}/calendar.ics`;
  const nextId =
    deadlines.find((d) => d.date >= todayIso)?.id ?? deadlines[0]?.id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Tax Calendar (FY 2026–27)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Advance tax, proof cutoffs &amp; ITR due dates—auto-synced with CBDT.
          </p>
          {lastSyncDate && (
            <p className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
              <RefreshCw className="w-3 h-3" />
              <span>Synced · {formatIndiaDate(lastSyncDate)}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={webcalUrl}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <CalendarPlus className="w-4 h-4" />
              Subscribe live calendar
            </a>
            <a
              href="/calendar.ics"
              download="taxbreaks-calendar.ics"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
            >
              <Download className="w-4 h-4" />
              Download .ics
            </a>
          </div>
        </div>
      </div>

      {deadlineClashes.length > 0 && (
        <div className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#92400e]">
            <AlertTriangle className="w-4 h-4" />
            <span>Unconfirmed Deadline Extension Watch</span>
          </div>
          {deadlineClashes.map((c) => (
            <div key={c.id} className="text-xs text-[#78350f] space-y-1">
              <p className="font-medium text-[#1c1917]">{c.title}</p>
              <p>{c.summary}</p>
              <Link href="/updates" className="inline-block underline font-medium text-[#a83226]">
                Inspect sources on Updates tracker →
              </Link>
            </div>
          ))}
        </div>
      )}

      <ReminderSignupForm emailConfigured={isReminderEmailConfigured()} />

      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 shadow-xs overflow-hidden">
        {deadlines
          .filter((d) => d.date >= todayIso)
          .map((d) => {
            const isNext = d.id === nextId;
            return (
              <article
                key={d.id}
                id={d.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-start gap-4 ${
                  isNext ? "bg-emerald-50/60" : ""
                }`}
              >
                <div className="sm:w-44 shrink-0">
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 tabular-nums">
                    <CalendarDays className="w-4 h-4 text-emerald-600" />
                    <span>{formatIndiaDate(d.date)}</span>
                  </div>
                  {isNext && (
                    <span className="block mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Next up
                    </span>
                  )}
                  {d.previous_date && (
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold whitespace-nowrap">
                      Extended from {formatIndiaDate(d.previous_date)}
                    </span>
                  )}
                </div>

                <div className="flex-1">
                  <h2 className="font-bold text-slate-900 text-base">
                    {d.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {d.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {d.personas.map((p) => (
                      <span
                        key={p}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                      >
                        {p}
                      </span>
                    ))}
                    {d.extended_by_url && d.extended_by_ref && (
                      <a
                        href={d.extended_by_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-700 underline ml-1"
                      >
                        {d.extended_by_ref}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
      </div>

      {deadlines.some((d) => d.date < todayIso) && (
        <details className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs group">
          <summary className="px-5 py-4 cursor-pointer list-none select-none flex items-center justify-between gap-2 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <span>
              Past deadlines ({deadlines.filter((d) => d.date < todayIso).length})
            </span>
            <span className="text-xs font-medium text-slate-400">
              Show / hide
            </span>
          </summary>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {deadlines
              .filter((d) => d.date < todayIso)
              .map((d) => (
                <article
                  key={d.id}
                  id={d.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-start gap-3 opacity-70"
                >
                  <div className="sm:w-44 shrink-0 text-xs font-semibold text-slate-600 tabular-nums">
                    {formatIndiaDate(d.date)}
                  </div>
                  <div className="flex-1 text-xs">
                    <h2 className="font-semibold text-slate-800">{d.title}</h2>
                    <p className="text-slate-500 mt-0.5">{d.description}</p>
                  </div>
                </article>
              ))}
          </div>
        </details>
      )}
    </div>
  );
}
