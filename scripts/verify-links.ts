import fs from "fs";
import path from "path";
import { loadAllBreaks, loadOfficialUpdates } from "../src/lib/content";

/**
 * Link-Health Verifier:
 * Deduplicates every external primary citation URL across all breaks & updates and checks
 * HTTP status via streaming GET (because egazette.gov.in rejects bare HEAD requests).
 */
async function checkUrl(
  url: string,
  attempt = 1
): Promise<{ url: string; ok: boolean; status: number | string }> {
  const cleanUrl = url.split("#")[0];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch(cleanUrl, {
      method: "GET",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      },
    });
    // Cancel body immediately after receiving status headers to avoid full PDF download
    try {
      await res.body?.cancel();
    } catch {
      // ignore stream cancel errors
    }
    return {
      url: cleanUrl,
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
    };
  } catch (err) {
    if (attempt < 2) {
      return checkUrl(url, attempt + 1);
    }
    return {
      url: cleanUrl,
      ok: false,
      status: (err as Error).message,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const warnOnly = process.argv.includes("--warn-only");
  const breaks = loadAllBreaks();
  const updates = loadOfficialUpdates();

  const urlSet = new Set<string>([
    "https://egazette.gov.in/WriteReadData/2025/265620.pdf",
    "https://egazette.gov.in/WriteReadData/2026/271439.pdf",
    "https://egazette.gov.in/WriteReadData/2026/275521.pdf",
    "https://egazette.gov.in/WriteReadData/2026/278426.pdf",
    "https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-03/En-Notified-IT-Rules-2026-20-03-2026.pdf",
    "https://www.indiabudget.gov.in/doc/memo.pdf",
    "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act-faq",
    "https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1",
    "https://www.incometax.gov.in/iec/foportal/",
  ]);

  for (const b of breaks) {
    urlSet.add(b.official_source_url.split("#")[0]);
    for (const s of b.sources ?? []) {
      urlSet.add(s.url.split("#")[0]);
    }
  }
  for (const u of updates) {
    urlSet.add(u.source_url.split("#")[0]);
  }

  // Also check watchlist base URLs
  const watchPath = path.join(process.cwd(), "content", "updates", "source-watchlist.json");
  if (fs.existsSync(watchPath)) {
    const entries = JSON.parse(fs.readFileSync(watchPath, "utf-8")) as Array<{ url: string }>;
    for (const e of entries) urlSet.add(e.url.split("#")[0]);
  }

  const urls = Array.from(urlSet).sort();
  console.log(`Verifying ${urls.length} unique primary statutory & GoI URLs...`);

  const results = [];
  for (const u of urls) {
    const r = await checkUrl(u);
    results.push(r);
    console.log(`  [${r.ok ? "OK" : "FAIL"}] ${r.status} -> ${r.url}`);
  }

  const failures = results.filter((r) => !r.ok);
  if (failures.length > 0) {
    console.error(`\n${failures.length} external official link check(s) failed.`);
    if (warnOnly) {
      console.warn("Continuing because --warn-only is enabled.");
      return;
    }
    process.exit(1);
  }
  console.log(`\nAll ${results.length} unique primary official URLs verified cleanly.`);
}

main();
