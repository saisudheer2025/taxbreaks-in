import crypto from "crypto";
import { NextResponse } from "next/server";
import { getLiveCalendarDeadlines } from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { getSiteUrl, getTodayIstIso } from "@/lib/site-url";
import { stripCrlf } from "@/lib/tokens";

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function daysBetweenIso(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

async function handleCron(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const siteUrl = getSiteUrl();

  if (cronSecret) {
    const authHeader = request.headers.get("authorization") || "";
    const expected = `Bearer ${cronSecret}`;
    if (!timingSafeMatch(authHeader, expected)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!supabaseUrl || !supabaseKey || !resendKey || !fromEmail) {
    return NextResponse.json(
      {
        ok: true,
        skipped: true,
        reason: "Email reminder credentials are not configured; browser .ics downloads active.",
      },
      { status: 200 }
    );
  }

  if (!cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayIst = getTodayIstIso();
  const deadlines = await getLiveCalendarDeadlines();
  const dueSoon = deadlines.filter((d) => {
    const diff = daysBetweenIso(todayIst, d.date);
    return diff === 14 || diff === 3;
  });

  if (dueSoon.length === 0) {
    return NextResponse.json({
      dateIst: todayIst,
      dispatched: 0,
      message: "No statutory deadlines are 14 or 3 days away today.",
    });
  }

  const subRes = await fetch(
    `${supabaseUrl}/rest/v1/reminder_subscribers?status=eq.active&select=email,unsubscribe_token,saved_slugs`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  );

  if (!subRes.ok) {
    return NextResponse.json(
      { error: "Failed to query active subscribers." },
      { status: 502 }
    );
  }

  const subscribers = (await subRes.json()) as Array<{
    email: string;
    unsubscribe_token: string;
    saved_slugs?: string[] | null;
  }>;

  let dispatched = 0;
  const summaryLines = dueSoon.map((d) => {
    const left = daysBetweenIso(todayIst, d.date);
    return `• ${d.title} (${formatIndiaDate(d.date)}, ${left} days left)\n  ${d.description}`;
  });
  const firstDeadline = dueSoon[0];
  const firstDaysLeft = daysBetweenIso(todayIst, firstDeadline.date);
  const subjectLine =
    dueSoon.length === 1
      ? `Reminder (${firstDaysLeft} days left): ${firstDeadline.title}`
      : `TaxBreaks.in: ${dueSoon.length} upcoming tax deadlines (${firstDaysLeft} days left)`;

  for (const sub of subscribers) {
    const unsubUrl = `${siteUrl}/api/v1/reminders/unsubscribe?token=${encodeURIComponent(
      sub.unsubscribe_token
    )}`;
    const savedCount = Array.isArray(sub.saved_slugs) ? sub.saved_slugs.length : 0;
    const savedLine =
      savedCount > 0
        ? [`You have ${savedCount} bookmarked break(s) tracked at ${siteUrl}/saved.`, ""]
        : [];
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: stripCrlf(fromEmail),
        to: [stripCrlf(sub.email)],
        subject: stripCrlf(subjectLine),
        headers: {
          "List-Unsubscribe": `<${unsubUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
        text: [
          "Indian Tax Deadline Reminder (Tax Year 2026–27)",
          "",
          ...summaryLines,
          "",
          ...savedLine,
          `View full FY 2026-27 calendar: ${siteUrl}/calendar`,
          `Unsubscribe anytime: ${unsubUrl}`,
        ].join("\n"),
      }),
    });
    if (emailRes.ok) dispatched++;
  }

  return NextResponse.json({
    dateIst: todayIst,
    deadlinesMatched: dueSoon.map((d) => d.id),
    dispatched,
  });
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
