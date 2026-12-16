import crypto from "crypto";
import { NextResponse } from "next/server";
import { readLiveStateRaw } from "@/lib/live-store";
import { runLiveStatutorySync } from "@/lib/live-sync-orchestrator";

export const maxDuration = 60;

const MIN_SYNC_INTERVAL_MS = 5 * 60 * 1000;

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function handleSync(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  if (!cronSecret || !timingSafeMatch(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const force = new URL(request.url).searchParams.get("force") === "1";
  if (!force) {
    const current = await readLiveStateRaw();
    const lastRunIso = current.sync_runs[0]?.completed_at;
    if (lastRunIso) {
      const elapsed = Date.now() - Date.parse(lastRunIso);
      if (elapsed >= 0 && elapsed < MIN_SYNC_INTERVAL_MS) {
        return NextResponse.json({
          ok: true,
          skipped: true,
          reason: "Idempotent guard: a sync run completed within the last 5 minutes.",
          lastRunAt: lastRunIso,
        });
      }
    }
  }

  const result = await runLiveStatutorySync({
    maxPdfExtractions: 8,
    persistRemote: true,
    sendAlerts: true,
  });

  return NextResponse.json({
    ok: true,
    run: result.run,
    persisted: result.persisted,
    newItemsCount: result.newItems.length,
    newClashesCount: result.newClashes.length,
    watchlistChanged: result.watchlistChangedNames,
    calendarAdded: result.calendarAddedIds,
  });
}

export async function POST(request: Request) {
  return handleSync(request);
}

export async function GET(request: Request) {
  return handleSync(request);
}
