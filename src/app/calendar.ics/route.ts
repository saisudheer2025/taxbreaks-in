import { NextResponse } from "next/server";
import { getLiveCalendarDeadlines } from "@/lib/content";
import { generateIcsCalendar } from "@/lib/ics";

export const revalidate = 900;

export async function GET() {
  const deadlines = await getLiveCalendarDeadlines();
  const ics = generateIcsCalendar(deadlines);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="taxbreaks-calendar.ics"',
      "Cache-Control": "public, max-age=900, s-maxage=900, stale-while-revalidate=600",
    },
  });
}
