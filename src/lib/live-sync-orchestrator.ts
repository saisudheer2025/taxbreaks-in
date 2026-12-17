import crypto from "crypto";
import type { TaxBreak } from "@tax-engine/core";
import { loadAllBreaks } from "./content";
import {
  detectDeadlineExtension,
  ensureNextFyCalendarDeadlines,
} from "./calendar-sync";
import { extractOfficialDocumentText } from "./doc-extractor";
import { analyzeOfficialNotice } from "./legal-analyzer";
import { readLiveStateRaw, writeLiveState } from "./live-store";
import type {
  BreakAlertRecord,
  ClashRecord,
  ExtendedOfficialUpdateItem,
  LiveAutomationState,
  LiveCalendarDeadline,
  SourceHealthItem,
  SyncRunRecord,
  WatchlistEntry,
} from "./live-types";
import { dispatchUrgentOwnerAlerts } from "./notifications";
import {
  matchImpactedBreaks,
  OFFICIAL_RSS_SOURCES,
  parseRssItems,
  parseSecondaryRssHeadlines,
  SECONDARY_WEB_SOURCES,
  type SecondaryHeadlineItem,
} from "./rss-sync";
import { getSiteUrl, getTodayIstIso } from "./site-url";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

async function fetchTextWithTimeout(
  url: string,
  accept: string,
  timeoutMs = 10_000
): Promise<{ status: number; body: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": BROWSER_UA, Accept: accept },
    });
    const body = await res.text();
    return { status: res.status, body };
  } catch (err) {
    console.warn(
      `[sync-orchestrator] Fetch failed for ${url}: ${(err as Error).message}`
    );
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function collectPrimaryFeeds(
  breaks: TaxBreak[],
  todayIst: string
): Promise<{ items: ExtendedOfficialUpdateItem[]; health: SourceHealthItem[] }> {
  const items: ExtendedOfficialUpdateItem[] = [];
  const health: SourceHealthItem[] = [];

  for (const src of OFFICIAL_RSS_SOURCES) {
    const res = await fetchTextWithTimeout(
      src.url,
      "application/rss+xml, application/xml, text/xml"
    );
    if (!res || res.status !== 200) {
      health.push({
        id: src.id,
        name: src.name,
        url: src.url,
        kind: "primary_rss",
        status: res?.status ?? "ERR",
        items_fetched: 0,
        last_checked_at: todayIst,
      });
      continue;
    }
    const parsed = parseRssItems(
      res.body,
      src.category,
      breaks,
      src.requireTaxFilter,
      src.strictTitlePattern
    );
    health.push({
      id: src.id,
      name: src.name,
      url: src.url,
      kind: "primary_rss",
      status: 200,
      items_fetched: parsed.length,
      last_checked_at: todayIst,
    });
    items.push(...parsed);
  }

  return { items, health };
}

async function collectSecondaryFeeds(
  todayIst: string
): Promise<{ headlines: SecondaryHeadlineItem[]; health: SourceHealthItem[] }> {
  const headlines: SecondaryHeadlineItem[] = [];
  const health: SourceHealthItem[] = [];

  for (const src of SECONDARY_WEB_SOURCES) {
    const res = await fetchTextWithTimeout(
      src.url,
      "application/rss+xml, application/xml, text/xml"
    );
    if (!res || res.status !== 200) {
      health.push({
        id: src.id,
        name: src.name,
        url: src.url,
        kind: "secondary_rss",
        status: res?.status ?? "ERR",
        items_fetched: 0,
        last_checked_at: todayIst,
      });
      continue;
    }
    const items = parseSecondaryRssHeadlines(
      res.body,
      src.name,
      src.requireTaxFilter
    );
    health.push({
      id: src.id,
      name: src.name,
      url: src.url,
      kind: "secondary_rss",
      status: 200,
      items_fetched: items.length,
      last_checked_at: todayIst,
    });
    headlines.push(...items);
  }

  return { headlines, health };
}

function detectWebConsensusClashes(params: {
  secondaryHeadlines: SecondaryHeadlineItem[];
  deadlines: LiveCalendarDeadline[];
  existingUpdates: Iterable<ExtendedOfficialUpdateItem>;
  existingClashes: ClashRecord[];
  breaks: TaxBreak[];
  todayIst: string;
}): ClashRecord[] {
  const {
    secondaryHeadlines,
    deadlines,
    existingUpdates,
    existingClashes,
    breaks,
    todayIst,
  } = params;

  const byDetectedDate = new Map<
    string,
    Array<{ item: SecondaryHeadlineItem; targetHint: string }>
  >();

  for (const item of secondaryHeadlines) {
    const ext = detectDeadlineExtension(item.title, item.summary);
    if (!ext) continue;
    const key = `${ext.detectedDateIso}|${ext.targetHint}`;
    const arr = byDetectedDate.get(key) ?? [];
    arr.push({ item, targetHint: ext.targetHint });
    byDetectedDate.set(key, arr);
  }

  const updatesList = Array.from(existingUpdates);
  const newClashes: ClashRecord[] = [];

  for (const [key, hits] of byDetectedDate.entries()) {
    const distinctSources = new Set(hits.map((h) => h.item.source));
    if (distinctSources.size < 2) continue;

    const [detectedDateIso, targetHint] = key.split("|");
    const confirmedInDeadlines = deadlines.some(
      (d) => d.date === detectedDateIso
    );
    const confirmedInOfficial = updatesList.some(
      (u) =>
        `${u.title} ${u.summary}`.includes(detectedDateIso.slice(0, 4)) &&
        u.severity === "deadline_extension"
    );
    if (confirmedInDeadlines || confirmedInOfficial) continue;

    const clashId = `web-ext-${crypto
      .createHash("sha256")
      .update(key)
      .digest("hex")
      .slice(0, 12)}`;
    if (existingClashes.some((c) => c.id === clashId)) continue;

    const impacted = matchImpactedBreaks(
      hits.map((h) => h.item.title).join(" "),
      breaks
    ).impactedSlugs;

    newClashes.push({
      id: clashId,
      status: "active",
      kind: "unconfirmed_web_consensus",
      title: `Multiple tax news outlets report ${targetHint} shift to ${detectedDateIso}`,
      summary: `${distinctSources.size} independent outlets reported a date change to ${detectedDateIso}, awaiting official CBDT Gazette/RSS confirmation.`,
      detected_at: todayIst,
      impacted_slugs: impacted,
      primary_refs: [],
      secondary_refs: hits.slice(0, 4).map((h) => ({
        title: h.item.title,
        url: h.item.url,
        source: h.item.source,
        published_date: h.item.published_date,
      })),
    });
  }

  return newClashes;
}

async function checkWatchlistPdfEntry(
  entry: WatchlistEntry,
  todayIst: string
): Promise<{
  nextEntry: WatchlistEntry;
  health: SourceHealthItem;
  changed: boolean;
}> {
  const nextEntry = { ...entry, last_checked_at: todayIst };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18_000);
  let changed = false;

  try {
    const res = await fetch(entry.url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": BROWSER_UA },
    });
    nextEntry.last_status = res.status;
    let firstChunk = new Uint8Array(0);
    try {
      const reader = res.body?.getReader();
      if (reader) {
        const { value } = await reader.read();
        if (value) firstChunk = value;
        await reader.cancel();
      }
    } catch {
      // ignore stream cancel errors
    }

    if (res.status === 200) {
      const sig = [
        res.headers.get("etag") ?? "",
        res.headers.get("last-modified") ?? "",
        res.headers.get("content-length") ?? "",
        crypto.createHash("sha256").update(firstChunk).digest("hex"),
      ].join("|");
      const nextHash = crypto
        .createHash("sha256")
        .update(sig)
        .digest("hex")
        .slice(0, 16);
      changed = Boolean(entry.content_sha256 && entry.content_sha256 !== nextHash);
      nextEntry.content_sha256 = nextHash;
    }

    return {
      nextEntry,
      changed,
      health: {
        id: entry.id,
        name: entry.name,
        url: entry.url,
        kind: "primary_pdf",
        status: res.status,
        items_fetched: res.status === 200 ? 1 : 0,
        last_checked_at: todayIst,
      },
    };
  } catch (err) {
    console.warn(
      `[sync-orchestrator] Watchlist PDF error (${entry.url}): ${(err as Error).message}`
    );
    return {
      nextEntry,
      changed: false,
      health: {
        id: entry.id,
        name: entry.name,
        url: entry.url,
        kind: "primary_pdf",
        status: "ERR",
        items_fetched: 0,
        last_checked_at: todayIst,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

async function refreshWatchlistPortals(
  watchlist: WatchlistEntry[],
  todayIst: string
): Promise<{
  nextWatchlist: WatchlistEntry[];
  health: SourceHealthItem[];
  changedNames: string[];
}> {
  const nextWatchlist: WatchlistEntry[] = [];
  const health: SourceHealthItem[] = [];
  const changedNames: string[] = [];

  for (const entry of watchlist) {
    if (entry.url.toLowerCase().includes(".pdf")) {
      const checked = await checkWatchlistPdfEntry(entry, todayIst);
      nextWatchlist.push(checked.nextEntry);
      health.push(checked.health);
      if (checked.changed) changedNames.push(entry.name);
      continue;
    }

    const res = await fetchTextWithTimeout(
      entry.url,
      "text/html,application/xhtml+xml,*/*",
      15_000
    );
    health.push({
      id: entry.id,
      name: entry.name,
      url: entry.url,
      kind: "primary_pdf",
      status: res?.status ?? "ERR",
      items_fetched: res?.status === 200 ? 1 : 0,
      last_checked_at: todayIst,
    });
    if (!res) {
      nextWatchlist.push({ ...entry });
      continue;
    }
    const nextEntry: WatchlistEntry = {
      ...entry,
      last_status: res.status,
      last_checked_at: todayIst,
    };
    if (res.status === 200) {
      const nextHash = crypto
        .createHash("sha256")
        .update(res.body.replace(/\s+/g, " ").trim())
        .digest("hex")
        .slice(0, 16);
      if (entry.content_sha256 && entry.content_sha256 !== nextHash) {
        changedNames.push(entry.name);
      }
      nextEntry.content_sha256 = nextHash;
    }
    nextWatchlist.push(nextEntry);
  }

  return { nextWatchlist, health, changedNames };
}

export interface OrchestratedSyncResult {
  state: LiveAutomationState;
  run: SyncRunRecord;
  newItems: ExtendedOfficialUpdateItem[];
  newClashes: ClashRecord[];
  watchlistChangedNames: string[];
  calendarAddedIds: string[];
  persisted: { blobWritten: boolean; supabaseWritten: boolean };
}

export async function runLiveStatutorySync(options?: {
  maxPdfExtractions?: number;
  persistRemote?: boolean;
  sendAlerts?: boolean;
}): Promise<OrchestratedSyncResult> {
  const maxPdfExtractions = options?.maxPdfExtractions ?? 8;
  const persistRemote = options?.persistRemote ?? true;
  const sendAlerts = options?.sendAlerts ?? true;

  const startedAt = new Date().toISOString();
  const todayIst = getTodayIstIso();
  const breaks = loadAllBreaks();
  const prevState = await readLiveStateRaw();

  const byFingerprint = new Map<string, ExtendedOfficialUpdateItem>(
    prevState.updates.map((u) => [u.fingerprint, u])
  );

  const [primary, secondary] = await Promise.all([
    collectPrimaryFeeds(breaks, todayIst),
    collectSecondaryFeeds(todayIst),
  ]);

  const newItemsRaw = primary.items.filter(
    (item) => !byFingerprint.has(item.fingerprint)
  );
  let pdfsExtracted = 0;
  let aiRuns = 0;
  let detRuns = 0;
  let autoAppliedDeadlines = 0;

  let nextDeadlines = [...prevState.deadlines];
  const dynamicChanges = [...prevState.dynamic_changes];
  const breakAlerts: Record<string, BreakAlertRecord[]> = {
    ...prevState.break_alerts,
  };
  const newClashes: ClashRecord[] = [];
  const criticalTitles: string[] = [];
  const notes: string[] = [];

  const sortedToAnalyze = [...newItemsRaw].sort((a, b) => {
    const score = (x: ExtendedOfficialUpdateItem) =>
      x.category === "Notification" || x.category === "Circular" ? 0 : 1;
    return score(a) - score(b);
  });

  for (const rawItem of sortedToAnalyze) {
    const extractedDoc =
      pdfsExtracted < maxPdfExtractions
        ? await extractOfficialDocumentText(rawItem.source_url)
        : null;
    if (extractedDoc) pdfsExtracted++;

    const analysis = await analyzeOfficialNotice(
      rawItem,
      extractedDoc?.text ?? null,
      breaks,
      nextDeadlines
    );
    if (analysis.analysis_engine === "ai-gateway") aiRuns++;
    else detRuns++;

    const enriched: ExtendedOfficialUpdateItem = {
      ...rawItem,
      summary: analysis.summary_plain_english || rawItem.summary,
      impacted_slugs: analysis.impacted_slugs,
      requires_rule_review: analysis.requires_rule_review,
      verbatim_quote: analysis.verbatim_quote,
      extracted_sections: analysis.extracted_sections,
      extracted_rules: analysis.extracted_rules,
      analysis_engine: analysis.analysis_engine,
      severity: analysis.severity,
      pdf_url: extractedDoc?.pdfUrl,
      corroborated_by: secondary.headlines
        .filter((s) => {
          const refToken = rawItem.reference_no.toLowerCase();
          return (
            refToken.length >= 6 &&
            `${s.title} ${s.summary}`.toLowerCase().includes(refToken)
          );
        })
        .map((s) => `${s.source}: ${s.title}`)
        .slice(0, 3),
    };
    byFingerprint.set(enriched.fingerprint, enriched);

    if (
      analysis.deadline_change &&
      analysis.deadline_change.confidence === "high"
    ) {
      const idx = nextDeadlines.findIndex(
        (d) => d.id === analysis.deadline_change?.target_deadline_id
      );
      if (
        idx >= 0 &&
        nextDeadlines[idx].date < analysis.deadline_change.new_date
      ) {
        const prev = nextDeadlines[idx];
        nextDeadlines[idx] = {
          ...prev,
          previous_date: prev.previous_date ?? prev.date,
          date: analysis.deadline_change.new_date,
          extended_by_ref: enriched.reference_no,
          extended_by_url: enriched.source_url,
          updated_at: todayIst,
          description: `${prev.description} [Extended from ${prev.date} via ${enriched.reference_no}]`,
        };
        autoAppliedDeadlines++;
        notes.push(
          `Auto-extended deadline ${prev.id}: ${prev.date} -> ${analysis.deadline_change.new_date} (${enriched.reference_no})`
        );
      }
    }

    if (analysis.dynamic_change_row) {
      const existsRow = dynamicChanges.some(
        (c) =>
          c.reference_no === analysis.dynamic_change_row?.reference_no &&
          c.sourceUrl === analysis.dynamic_change_row?.sourceUrl
      );
      if (!existsRow) dynamicChanges.unshift(analysis.dynamic_change_row);
    }

    for (const slug of enriched.impacted_slugs) {
      const existingAlerts = breakAlerts[slug] ?? [];
      if (!existingAlerts.some((a) => a.reference_no === enriched.reference_no)) {
        const alert: BreakAlertRecord = {
          slug,
          level:
            enriched.severity === "deadline_extension"
              ? "deadline_extension"
              : enriched.requires_rule_review
                ? "amendment"
                : "info",
          headline: `${enriched.reference_no}: ${enriched.title.slice(0, 110)}`,
          summary: enriched.summary,
          verbatim_quote: enriched.verbatim_quote,
          reference_no: enriched.reference_no,
          published_date: enriched.published_date,
          source_url: enriched.pdf_url || enriched.source_url,
          analysis_engine: enriched.analysis_engine || "deterministic-pdf",
          requires_math_review: enriched.severity === "rate_or_cap_change",
        };
        breakAlerts[slug] = [alert, ...existingAlerts].slice(0, 5);
      }
    }

    if (enriched.severity === "rate_or_cap_change") {
      criticalTitles.push(`${enriched.reference_no}: ${enriched.title}`);
      const clashId = `math-${enriched.fingerprint}`;
      if (!prevState.clashes.some((c) => c.id === clashId)) {
        newClashes.push({
          id: clashId,
          status: "active",
          kind: "statutory_math_review",
          title: `Statutory rule/rate amendment: ${enriched.reference_no}`,
          summary: enriched.verbatim_quote || enriched.title,
          detected_at: todayIst,
          impacted_slugs: enriched.impacted_slugs,
          primary_refs: [enriched.pdf_url || enriched.source_url],
          secondary_refs: [],
        });
      }
    }
  }

  newClashes.push(
    ...detectWebConsensusClashes({
      secondaryHeadlines: secondary.headlines,
      deadlines: nextDeadlines,
      existingUpdates: byFingerprint.values(),
      existingClashes: [...newClashes, ...prevState.clashes],
      breaks,
      todayIst,
    })
  );

  const watchlistRes = await refreshWatchlistPortals(
    prevState.watchlist,
    todayIst
  );
  for (const name of watchlistRes.changedNames) {
    criticalTitles.push(`Primary Statute/Rules PDF updated: ${name}`);
  }

  const rollover = ensureNextFyCalendarDeadlines(nextDeadlines, todayIst);
  nextDeadlines = rollover.deadlines;

  const sourceHealth = [
    ...primary.health,
    ...secondary.health,
    ...watchlistRes.health,
  ];
  const mergedClashes = [...newClashes, ...prevState.clashes].slice(0, 50);
  const runRecord: SyncRunRecord = {
    run_id: `run-${Date.now()}`,
    started_at: startedAt,
    completed_at: new Date().toISOString(),
    region: process.env.VERCEL_REGION || "local",
    analysis_engine:
      aiRuns > 0 && detRuns > 0
        ? "mixed"
        : aiRuns > 0
          ? "ai-gateway"
          : "deterministic-pdf",
    sources_ok: sourceHealth.filter((s) => s.status === 200).length,
    sources_total: sourceHealth.length,
    new_official_items: newItemsRaw.length,
    pdfs_extracted: pdfsExtracted,
    auto_applied_deadlines: autoAppliedDeadlines,
    active_clashes: mergedClashes.filter((c) => c.status === "active").length,
    notes,
  };

  const nextState: LiveAutomationState = {
    schema_version: 1,
    updated_at: new Date().toISOString(),
    last_digest_sent_at: prevState.last_digest_sent_at,
    updates: Array.from(byFingerprint.values())
      .sort((a, b) => b.published_date.localeCompare(a.published_date))
      .slice(0, 180),
    deadlines: nextDeadlines,
    watchlist: watchlistRes.nextWatchlist,
    break_alerts: breakAlerts,
    clashes: mergedClashes,
    dynamic_changes: dynamicChanges.slice(0, 40),
    source_health: sourceHealth,
    sync_runs: [runRecord, ...prevState.sync_runs].slice(0, 40),
  };

  const persisted = persistRemote
    ? await writeLiveState(nextState)
    : { blobWritten: false, supabaseWritten: false };

  if (sendAlerts && (newClashes.length > 0 || criticalTitles.length > 0)) {
    await dispatchUrgentOwnerAlerts({
      newClashes,
      criticalTitles,
      siteUrl: getSiteUrl(),
    });
  }

  return {
    state: nextState,
    run: runRecord,
    newItems: newItemsRaw,
    newClashes,
    watchlistChangedNames: watchlistRes.changedNames,
    calendarAddedIds: rollover.addedIds,
    persisted,
  };
}
