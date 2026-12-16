import crypto from "crypto";
import { NextResponse } from "next/server";
import { readLiveStateRaw, writeLiveState } from "@/lib/live-store";
import { dispatchWeeklyOwnerDigest } from "@/lib/notifications";
import { getSiteUrl } from "@/lib/site-url";

export const maxDuration = 30;

const MIN_DIGEST_INTERVAL_MS = 20 * 60 * 60 * 1000;

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function handleDigest(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  if (!cronSecret || !timingSafeMatch(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = await readLiveStateRaw();
  const force = new URL(request.url).searchParams.get("force") === "1";
  if (!force && state.last_digest_sent_at) {
    const elapsed = Date.now() - Date.parse(state.last_digest_sent_at);
    if (elapsed >= 0 && elapsed < MIN_DIGEST_INTERVAL_MS) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: "Idempotent guard: weekly digest already sent within the last 20 hours.",
        lastDigestSentAt: state.last_digest_sent_at,
      });
    }
  }

  const sevenDaysAgoIso = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const recentRuns = state.sync_runs.filter(
    (r) => r.completed_at >= sevenDaysAgoIso
  );
  const recentUpdates = state.updates.filter(
    (u) => u.published_date >= sevenDaysAgoIso.slice(0, 10)
  );
  const extendedDeadlinesCount = state.deadlines.filter(
    (d) =>
      Boolean(d.previous_date) &&
      (d.updated_at ?? "") >= sevenDaysAgoIso.slice(0, 10)
  ).length;
  const activeClashes = state.clashes.filter((c) => c.status === "active");

  const delivery = await dispatchWeeklyOwnerDigest({
    runs: recentRuns,
    activeClashes,
    recentUpdatesCount: recentUpdates.length,
    extendedDeadlinesCount,
    siteUrl: getSiteUrl(),
  });

  await writeLiveState({
    ...state,
    last_digest_sent_at: new Date().toISOString(),
  });

  return NextResponse.json({
    ok: true,
    delivery,
    summary: {
      runsCount: recentRuns.length,
      recentUpdatesCount: recentUpdates.length,
      extendedDeadlinesCount,
      activeClashesCount: activeClashes.length,
    },
  });
}

export async function POST(request: Request) {
  return handleDigest(request);
}

export async function GET(request: Request) {
  return handleDigest(request);
}
