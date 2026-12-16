import crypto from "crypto";
import { loadAllBreaks } from "./content";
import { detectDeadlineExtension, ensureNextFyCalendarDeadlines } from "./calendar-sync";
import { extractOfficialDocumentText } from "./doc-extractor";
import { analyzeOfficialNotice } from "./legal-analyzer";
import { readLiveStateRaw, writeLiveState } from "./live-store";
import type {
  BreakAlertRecord,
  ClashRecord,
  ExtendedOfficialUpdateItem,
  LiveAutomationState,
  SourceHealthItem,
  SyncRunRecord,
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
    console.warn(`[sync-orchestrator] Fetch failed for ${url}: ${(err as Error).message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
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
  const sourceHealth: SourceHealthItem[] = [];
  const notes: string[] = [];

  // 1. Fetch all Primary GoI & Regulatory RSS Feeds
  const fetchedOfficial: ExtendedOfficialUpdateItem[] = [];
  for (const src of OFFICIAL_RSS_SOURCES) {
    const res = await fetchTextWithTimeout(
      src.url,
      "application/rss+xml, application/xml, text/xml"
    );
    if (!res || res.status !== 200) {
      sourceHealth.push({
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
    sourceHealth.push({
      id: src.id,
      name: src.name,
      url: src.url,
      kind: "primary_rss",
      status: 200,
      items_fetched: parsed.length,
      last_checked_at: todayIst,
    });
    fetchedOfficial.push(...parsed);
  }

  // 2. Fetch Secondary Internet Tax News Feeds for Cross-Verification & Clash Detection
  const secondaryHeadlines: SecondaryHeadlineItem[] = [];
  for (const src of SECONDARY_WEB_SOURCES) {
    const res = await fetchTextWithTimeout(
      src.url,
      "application/rss+xml, application/xml, text/xml"
    );
    if (!res || res.status !== 200) {
      sourceHealth.push({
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
    sourceHealth.push({
      id: src.id,
      name: src.name,
      url: src.url,
      kind: "secondary_rss",
      status: 200,
      items_fetched: items.length,
      last_checked_at: todayIst,
    });
    secondaryHeadlines.push(...items);
  }

  // 3. Identify new official items (or older items lacking PDF/deep analysis)
  const newItemsRaw = fetchedOfficial.filter(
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

  // Process newly discovered official items (prioritizing Notifications & Circulars)
  const sortedToAnalyze = [...newItemsRaw].sort((a, b) => {
    const score = (x: ExtendedOfficialUpdateItem) =>
      x.category === "Notification" || x.category === "Circular" ? 0 : 1;
    return score(a) - score(b);
  });

  for (const rawItem of sortedToAnalyze) {
    let extractedDoc: Awaited<ReturnType<typeof extractOfficialDocumentText>> =
      null;
    if (pdfsExtracted < maxPdfExtractions) {
      extractedDoc = await extractOfficialDocumentText(rawItem.source_url);
      if (extractedDoc) {
        pdfsExtracted++;
      }
    }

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
      corroborated_by: secondaryHeadlines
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

    // Auto-apply high-confidence official deadline extensions directly to live deadlines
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

    // Record newly extracted dynamic /changes row if distinct
    if (analysis.dynamic_change_row) {
      const existsRow = dynamicChanges.some(
        (c) =>
          c.reference_no === analysis.dynamic_change_row?.reference_no &&
          c.sourceUrl === analysis.dynamic_change_row?.sourceUrl
      );
      if (!existsRow) {
        dynamicChanges.unshift(analysis.dynamic_change_row);
      }
    }

    // Surface prominent live banners on all impacted break pages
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

  // 4. Secondary Web Consensus Clash Detector (catches internet news reporting changes not yet in official RSS)
  const webExtensionCandidates = secondaryHeadlines
    .map((item) => ({
      item,
      ext: detectDeadlineExtension(item.title, item.summary),
    }))
    .filter((x) => x.ext !== null);

  const byDetectedDate = new Map<
    string,
    Array<{ item: SecondaryHeadlineItem; targetHint: string }>
  >();
  for (const { item, ext } of webExtensionCandidates) {
    if (!ext) continue;
    const key = `${ext.detectedDateIso}|${ext.targetHint}`;
    const arr = byDetectedDate.get(key) ?? [];
    arr.push({ item, targetHint: ext.targetHint });
    byDetectedDate.set(key, arr);
  }

  for (const [key, hits] of byDetectedDate.entries()) {
    const distinctSources = new Set(hits.map((h) => h.item.source));
    if (distinctSources.size < 2) continue;
    const [detectedDateIso, targetHint] = key.split("|");
    const alreadyInDeadlines = nextDeadlines.some(
      (d) => d.date === detectedDateIso
    );
    const alreadyInOfficial = Array.from(byFingerprint.values()).some((u) =>
      `${u.title} ${u.summary}`.includes(detectedDateIso.slice(0, 4)) &&
      u.severity === "deadline_extension"
    );
    if (!alreadyInDeadlines && !alreadyInOfficial) {
      const clashId = `web-ext-${crypto
        .createHash("sha256")
        .update(key)
        .digest("hex")
        .slice(0, 12)}`;
      if (!prevState.clashes.some((c) => c.id === clashId)) {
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
    }
  }

  // 5. Fingerprint Watchlist Primary Portals & PDFs
  const nextWatchlist = prevState.watchlist.map((e) => ({ ...e }));
  const watchlistChangedNames: string[] = [];

  for (const entry of nextWatchlist) {
    const isPdf = entry.url.toLowerCase().includes(".pdf");
    if (isPdf) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18_000);
      try {
        const res = await fetch(entry.url, {
          method: "GET",
          redirect: "follow",
          signal: controller.signal,
          headers: { "User-Agent": BROWSER_UA },
        });
        entry.last_status = res.status;
        entry.last_checked_at = todayIst;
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
        sourceHealth.push({
          id: entry.id,
          name: entry.name,
          url: entry.url,
          kind: "primary_pdf",
          status: res.status,
          items_fetched: res.status === 200 ? 1 : 0,
          last_checked_at: todayIst,
        });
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
          if (entry.content_sha256 && entry.content_sha256 !== nextHash) {
            watchlistChangedNames.push(entry.name);
            criticalTitles.push(`Primary Statute/Rules PDF updated: ${entry.name}`);
          }
          entry.content_sha256 = nextHash;
        }
      } catch (err) {
        entry.last_checked_at = todayIst;
        sourceHealth.push({
          id: entry.id,
          name: entry.name,
          url: entry.url,
          kind: "primary_pdf",
          status: "ERR",
          items_fetched: 0,
          last_checked_at: todayIst,
        });
        console.warn(`[sync-orchestrator] Watchlist PDF error (${entry.url}): ${(err as Error).message}`);
      } finally {
        clearTimeout(timer);
      }
      continue;
    }

    const res = await fetchTextWithTimeout(
      entry.url,
      "text/html,application/xhtml+xml,*/*",
      15_000
    );
    sourceHealth.push({
      id: entry.id,
      name: entry.name,
      url: entry.url,
      kind: "primary_pdf",
      status: res?.status ?? "ERR",
      items_fetched: res?.status === 200 ? 1 : 0,
      last_checked_at: todayIst,
    });
    if (!res) continue;
    entry.last_status = res.status;
    entry.last_checked_at = todayIst;
    if (res.status === 200) {
      const nextHash = crypto
        .createHash("sha256")
        .update(res.body.replace(/\s+/g, " ").trim())
        .digest("hex")
        .slice(0, 16);
      if (entry.content_sha256 && entry.content_sha256 !== nextHash) {
        watchlistChangedNames.push(entry.name);
      }
      entry.content_sha256 = nextHash;
    }
  }

  // 6. Automatic Next-FY Calendar Rollover
  const rollover = ensureNextFyCalendarDeadlines(nextDeadlines, todayIst);
  nextDeadlines = rollover.deadlines;

  const mergedUpdates = Array.from(byFingerprint.values())
    .sort((a, b) => b.published_date.localeCompare(a.published_date))
    .slice(0, 180);

  const mergedClashes = [...newClashes, ...prevState.clashes].slice(0, 50);
  const activeClashesCount = mergedClashes.filter(
    (c) => c.status === "active"
  ).length;

  const sourcesOk = sourceHealth.filter((s) => s.status === 200).length;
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
    sources_ok: sourcesOk,
    sources_total: sourceHealth.length,
    new_official_items: newItemsRaw.length,
    pdfs_extracted: pdfsExtracted,
    auto_applied_deadlines: autoAppliedDeadlines,
    active_clashes: activeClashesCount,
    notes,
  };

  const nextState: LiveAutomationState = {
    schema_version: 1,
    updated_at: new Date().toISOString(),
    last_digest_sent_at: prevState.last_digest_sent_at,
    updates: mergedUpdates,
    deadlines: nextDeadlines,
    watchlist: nextWatchlist,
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
    watchlistChangedNames,
    calendarAddedIds: rollover.addedIds,
    persisted,
  };
}
