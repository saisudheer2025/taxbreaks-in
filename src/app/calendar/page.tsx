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

export const revalidate = 900;

export const metadata = {
  title: "India Tax Calendar (FY 2026–27)",
  description:
    "Chronological advance tax, investment cutoff, and ITR filing dates for Indian Tax Year 2026–27 with live subscribable .ics calendar.",
  alternates: { canonical: "/calendar" },
};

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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            FY 2026–27 Statutory Schedule
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
            Tax calendar & deadlines
          </h1>
          <p className="text-sm text-[#57534e] mt-2">
            Key advance tax instalments, employer proof windows, and ITR filing dates under the Income-tax Act, 2025.
          </p>
          {lastSyncDate && (
            <p className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] text-[11px] font-medium text-[#166534] whitespace-nowrap">
              <RefreshCw className="w-3 h-3" />
              <span>
                Auto-synced continuously · Last checked {formatIndiaDate(lastSyncDate)}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={webcalUrl}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#1c1917] text-white hover:bg-[#332e2a]"
            >
              <CalendarPlus className="w-4 h-4" />
              Subscribe live calendar
            </a>
            <a
              href="/calendar.ics"
              download="taxbreaks-calendar.ics"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2]"
            >
              <Download className="w-4 h-4" />
              Download .ics
            </a>
          </div>
          <p className="text-[11px] text-[#57534e]">
            Subscribe = auto-updates if dates change · Download = one-time file
          </p>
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
              <div className="sm:w-40 shrink-0">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1c1917] tabular-nums">
                  <CalendarDays className="w-4 h-4 text-[#a83226]" />
                  <span>{formatIndiaDate(d.date)}</span>
                </div>
                {isNext && (
                  <span className="block mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#a83226]">
                    Next scheduled
                  </span>
                )}
                {d.previous_date && (
                  <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded bg-[#f0fdf4] text-[#166534] border border-[#bbf7d0] font-medium whitespace-nowrap">
                    Extended from {formatIndiaDate(d.previous_date)}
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
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  {d.personas.map((p) => (
                    <span
                      key={p}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#f3ede2] text-[#57534e]"
                    >
                      {p}
                    </span>
                  ))}
                  {d.extended_by_url && d.extended_by_ref && (
                    <a
                      href={d.extended_by_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#a83226] underline ml-1"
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
    </div>
  );
}
