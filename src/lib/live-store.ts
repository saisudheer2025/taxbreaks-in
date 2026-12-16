import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { get as getBlob, put as putBlob } from "@vercel/blob";
import {
  ExtendedOfficialUpdateSchema,
  LiveAutomationStateSchema,
  LiveCalendarDeadlineSchema,
  WatchlistEntrySchema,
  type LiveAutomationState,
  type LiveCalendarDeadline,
  type WatchlistEntry,
  type ExtendedOfficialUpdateItem,
} from "./live-types";

const LIVE_BLOB_PATHNAME = "live/taxbreaks-state.json";
const SUPABASE_STATE_KEY = "taxbreaks_live_state";

export const LIVE_CACHE_TAGS = [
  "live-state",
  "live-updates",
  "live-calendar",
  "live-break-alerts",
  "live-changes",
] as const;

function hasBlobStorage(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)
  );
}

function hasSupabaseStorage(): boolean {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function loadSeedStateFromRepo(): LiveAutomationState {
  const contentDir = path.join(process.cwd(), "content");

  let updates: ExtendedOfficialUpdateItem[] = [];
  const feedPath = path.join(contentDir, "updates", "official-feed.json");
  if (fs.existsSync(feedPath)) {
    const raw = JSON.parse(fs.readFileSync(feedPath, "utf-8"));
    if (Array.isArray(raw)) {
      updates = raw
        .map((item) => ExtendedOfficialUpdateSchema.parse(item))
        .sort((a, b) => b.published_date.localeCompare(a.published_date));
    }
  }

  let deadlines: LiveCalendarDeadline[] = [];
  const calPath = path.join(contentDir, "calendar-2026-27.yaml");
  if (fs.existsSync(calPath)) {
    const raw = yaml.load(fs.readFileSync(calPath, "utf-8"));
    if (Array.isArray(raw)) {
      deadlines = raw
        .map((item) => LiveCalendarDeadlineSchema.parse(item))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  let watchlist: WatchlistEntry[] = [];
  const watchPath = path.join(contentDir, "updates", "source-watchlist.json");
  if (fs.existsSync(watchPath)) {
    const raw = JSON.parse(fs.readFileSync(watchPath, "utf-8"));
    if (Array.isArray(raw)) {
      watchlist = raw.map((item) => WatchlistEntrySchema.parse(item));
    }
  }

  const latestChecked = watchlist
    .map((w) => w.last_checked_at)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .pop();

  const snapshotPath = path.join(contentDir, "updates", "live-snapshot.json");
  if (fs.existsSync(snapshotPath)) {
    try {
      const snapRaw = JSON.parse(fs.readFileSync(snapshotPath, "utf-8"));
      const parsed = LiveAutomationStateSchema.safeParse(snapRaw);
      if (parsed.success) {
        return {
          ...parsed.data,
          updates: updates.length > 0 ? updates : parsed.data.updates,
          deadlines: deadlines.length > 0 ? deadlines : parsed.data.deadlines,
          watchlist: watchlist.length > 0 ? watchlist : parsed.data.watchlist,
        };
      }
    } catch {
      // ignore malformed snapshot and use base defaults
    }
  }

  return {
    schema_version: 1,
    updated_at: latestChecked
      ? `${latestChecked}T02:00:00.000Z`
      : "2026-12-13T02:00:00.000Z",
    updates,
    deadlines,
    watchlist,
    break_alerts: {},
    clashes: [],
    dynamic_changes: [],
    source_health: [],
    sync_runs: [],
  };
}

async function readFromVercelBlob(): Promise<LiveAutomationState | null> {
  if (!hasBlobStorage()) return null;
  try {
    const res = await getBlob(LIVE_BLOB_PATHNAME, {
      access: "private",
      useCache: false,
    });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    const parsed = LiveAutomationStateSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch (err) {
    console.warn(
      `[live-store] Vercel Blob read skipped: ${(err as Error).message}`
    );
    return null;
  }
}

async function readFromSupabase(): Promise<LiveAutomationState | null> {
  if (!hasSupabaseStorage()) return null;
  const supabaseUrl = process.env.SUPABASE_URL!;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/live_automation_state?key=eq.${SUPABASE_STATE_KEY}&select=payload`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ payload?: unknown }>;
    if (!rows[0]?.payload) return null;
    const parsed = LiveAutomationStateSchema.safeParse(rows[0].payload);
    return parsed.success ? parsed.data : null;
  } catch (err) {
    console.warn(
      `[live-store] Supabase read skipped: ${(err as Error).message}`
    );
    return null;
  }
}

/**
 * Reads live automation state from private Vercel Blob (bom1) -> Supabase -> repo seed.
 * Merges static repo entries cleanly so baseline repo edits are never lost.
 */
export async function readLiveStateRaw(): Promise<LiveAutomationState> {
  const seed = loadSeedStateFromRepo();
  const remote = (await readFromVercelBlob()) ?? (await readFromSupabase());
  if (!remote) return seed;

  // Merge repo updates that aren't in remote yet (preserving richer remote records)
  const updateMap = new Map<string, ExtendedOfficialUpdateItem>();
  for (const u of seed.updates) updateMap.set(u.fingerprint, u);
  for (const u of remote.updates) updateMap.set(u.fingerprint, u);
  const mergedUpdates = Array.from(updateMap.values())
    .sort((a, b) => b.published_date.localeCompare(a.published_date))
    .slice(0, 180);

  // Merge deadlines (remote wins for same id so automated extensions apply immediately)
  const deadlineMap = new Map<string, LiveCalendarDeadline>();
  for (const d of seed.deadlines) deadlineMap.set(d.id, d);
  for (const d of remote.deadlines) deadlineMap.set(d.id, d);
  const mergedDeadlines = Array.from(deadlineMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return {
    ...remote,
    updates: mergedUpdates,
    deadlines: mergedDeadlines,
    watchlist: remote.watchlist.length > 0 ? remote.watchlist : seed.watchlist,
  };
}

export async function invalidateLiveCaches(): Promise<void> {
  try {
    const { revalidateTag } = await import("next/cache");
    for (const tag of LIVE_CACHE_TAGS) {
      revalidateTag(tag, { expire: 0 });
    }
  } catch {
    // Running outside Next.js server context (e.g. CLI script or tests)
  }
}

export async function writeLiveState(
  state: LiveAutomationState
): Promise<{ blobWritten: boolean; supabaseWritten: boolean }> {
  const validated = LiveAutomationStateSchema.parse(state);
  let blobWritten = false;
  let supabaseWritten = false;

  if (hasBlobStorage()) {
    try {
      await putBlob(LIVE_BLOB_PATHNAME, JSON.stringify(validated, null, 2), {
        access: "private",
        allowOverwrite: true,
        addRandomSuffix: false,
        contentType: "application/json",
      });
      blobWritten = true;
    } catch (err) {
      console.error(
        `[live-store] Vercel Blob write failed: ${(err as Error).message}`
      );
    }
  }

  if (hasSupabaseStorage()) {
    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/live_automation_state?on_conflict=key`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify({
            key: SUPABASE_STATE_KEY,
            payload: validated,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      supabaseWritten = res.ok;
    } catch (err) {
      console.error(
        `[live-store] Supabase write failed: ${(err as Error).message}`
      );
    }
  }

  await invalidateLiveCaches();
  return { blobWritten, supabaseWritten };
}
