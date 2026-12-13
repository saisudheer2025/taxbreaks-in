import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { OfficialUpdateItem } from "@tax-engine/core";
import { loadAllBreaks, loadOfficialUpdates } from "../src/lib/content";
import {
  OFFICIAL_HTML_NEWS_SOURCES,
  OFFICIAL_RSS_SOURCES,
  parseITDLatestNewsHtml,
  parseRssItems,
} from "../src/lib/rss-sync";

interface WatchlistEntry {
  id: string;
  name: string;
  url: string;
  last_status: number | null;
  content_sha256: string | null;
  last_checked_at: string;
}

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
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; TaxCodeIndia-StatutorySync/1.0)",
        Accept: accept,
      },
    });
    const body = await res.text();
    return { status: res.status, body };
  } catch (err) {
    console.warn(`Failed fetching ${url}: ${(err as Error).message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const breaks = loadAllBreaks();
  const existing = loadOfficialUpdates();
  const byFingerprint = new Map<string, OfficialUpdateItem>(
    existing.map((item) => [item.fingerprint, item])
  );

  let addedCount = 0;

  // 1. Poll official RSS feeds (CBDT Notifications/Circulars + PIB Press Releases)
  for (const src of OFFICIAL_RSS_SOURCES) {
    const res = await fetchTextWithTimeout(
      src.url,
      "application/rss+xml, application/xml, text/xml"
    );
    if (!res || res.status !== 200) {
      console.warn(
        `Feed returned HTTP ${res?.status ?? "ERR"}: ${src.url}`
      );
      continue;
    }
    const parsed = parseRssItems(
      res.body,
      src.category,
      breaks,
      src.requireTaxFilter
    );
    for (const item of parsed) {
      if (!byFingerprint.has(item.fingerprint)) {
        byFingerprint.set(item.fingerprint, item);
        addedCount++;
      }
    }
  }

  // 1b. Poll official e-Filing Latest News page (replaces 403 legacy RSS)
  for (const src of OFFICIAL_HTML_NEWS_SOURCES) {
    const res = await fetchTextWithTimeout(src.url, "text/html");
    if (!res || res.status !== 200) continue;
    const parsed = parseITDLatestNewsHtml(
      res.body,
      src.baseOrigin,
      src.category,
      breaks
    );
    for (const item of parsed) {
      if (!byFingerprint.has(item.fingerprint)) {
        byFingerprint.set(item.fingerprint, item);
        addedCount++;
      }
    }
  }

  const merged = Array.from(byFingerprint.values())
    .sort((a, b) => b.published_date.localeCompare(a.published_date))
    .slice(0, 150);

  const feedOutPath = path.join(
    process.cwd(),
    "content",
    "updates",
    "official-feed.json"
  );
  fs.mkdirSync(path.dirname(feedOutPath), { recursive: true });
  fs.writeFileSync(feedOutPath, JSON.stringify(merged, null, 2) + "\n", "utf-8");

  // 2. Fingerprint live official GoI portals in source-watchlist.json
  const watchlistPath = path.join(
    process.cwd(),
    "content",
    "updates",
    "source-watchlist.json"
  );
  let watchlistChanged = 0;
  if (fs.existsSync(watchlistPath)) {
    const watchlist = JSON.parse(
      fs.readFileSync(watchlistPath, "utf-8")
    ) as WatchlistEntry[];
    const today = new Date().toISOString().slice(0, 10);

    for (const entry of watchlist) {
      const isPdf = entry.url.toLowerCase().includes(".pdf");
      if (isPdf) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 25_000);
        try {
          const res = await fetch(entry.url, {
            method: "GET",
            redirect: "follow",
            signal: controller.signal,
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
            },
          });
          entry.last_status = res.status;
          entry.last_checked_at = today;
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
            if (entry.content_sha256 && entry.content_sha256 !== nextHash) {
              watchlistChanged++;
            }
            entry.content_sha256 = nextHash;
          }
        } catch (err) {
          console.warn(`PDF check failed for ${entry.url}: ${(err as Error).message}`);
        } finally {
          clearTimeout(timer);
        }
        continue;
      }

      const res = await fetchTextWithTimeout(
        entry.url,
        "text/html,application/xhtml+xml,*/*",
        20_000
      );
      if (!res) continue;
      entry.last_status = res.status;
      entry.last_checked_at = today;
      if (res.status === 200) {
        const nextHash = crypto
          .createHash("sha256")
          .update(res.body.replace(/\s+/g, " ").trim())
          .digest("hex")
          .slice(0, 16);
        if (entry.content_sha256 && entry.content_sha256 !== nextHash) {
          watchlistChanged++;
        }
        entry.content_sha256 = nextHash;
      }
    }

    fs.writeFileSync(
      watchlistPath,
      JSON.stringify(watchlist, null, 2) + "\n",
      "utf-8"
    );
  }

  console.log(
    `Official sync complete: +${addedCount} new RSS items (${merged.length} total), ${watchlistChanged} monitored official portal hash changes.`
  );
}

main();
