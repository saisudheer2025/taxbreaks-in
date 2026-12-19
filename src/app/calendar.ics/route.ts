import { NextResponse } from "next/server";
import { getLiveAutomationState, getLiveCalendarDeadlines } from "@/lib/content";
import { generateIcsCalendar } from "@/lib/ics";

export const revalidate = 900;

export async function GET() {
  const [deadlines, liveState] = await Promise.all([
    getLiveCalendarDeadlines(),
    getLiveAutomationState(),
  ]);
  const stableStamp =
    liveState.sync_runs[0]?.completed_at ?? liveState.updated_at;
  const ics = generateIcsCalendar(
    deadlines,
    "TaxBreaks.in Statutory Tax Deadlines",
    stableStamp
  );

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="taxbreaks-calendar.ics"',
      "Cache-Control": "public, max-age=900, s-maxage=900, stale-while-revalidate=600",
    },
  });
}
