import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { runLiveStatutorySync } from "../src/lib/live-sync-orchestrator";

function appendGitHubOutput(key: string, value: string) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;
  fs.appendFileSync(outPath, `${key}=${value}\n`, "utf-8");
}

async function main() {
  const result = await runLiveStatutorySync({
    maxPdfExtractions: 10,
    persistRemote: Boolean(
      process.env.BLOB_READ_WRITE_TOKEN || process.env.SUPABASE_URL
    ),
    sendAlerts: false,
  });

  // Persist static repo files cleanly (base schema fields compatible with build-index + Zod)
  const feedOutPath = path.join(
    process.cwd(),
    "content",
    "updates",
    "official-feed.json"
  );
  fs.mkdirSync(path.dirname(feedOutPath), { recursive: true });
  fs.writeFileSync(
    feedOutPath,
    JSON.stringify(result.state.updates.slice(0, 150), null, 2) + "\n",
    "utf-8"
  );

  const watchlistPath = path.join(
    process.cwd(),
    "content",
    "updates",
    "source-watchlist.json"
  );
  fs.writeFileSync(
    watchlistPath,
    JSON.stringify(result.state.watchlist, null, 2) + "\n",
    "utf-8"
  );

  const calPath = path.join(process.cwd(), "content", "calendar-2026-27.yaml");
  fs.writeFileSync(
    calPath,
    yaml.dump(result.state.deadlines, { lineWidth: 88, noRefs: true }),
    "utf-8"
  );

  const snapshotPath = path.join(
    process.cwd(),
    "content",
    "updates",
    "live-snapshot.json"
  );
  fs.writeFileSync(
    snapshotPath,
    JSON.stringify(result.state, null, 2) + "\n",
    "utf-8"
  );

  const ruleReviewItems = result.newItems.filter((i) => i.requires_rule_review);
  const needsReview =
    ruleReviewItems.length > 0 ||
    result.watchlistChangedNames.length > 0 ||
    result.newClashes.length > 0;

  appendGitHubOutput("needs_review", needsReview ? "true" : "false");
  appendGitHubOutput("new_items_count", String(result.newItems.length));
  appendGitHubOutput(
    "watchlist_changed",
    String(result.watchlistChangedNames.length)
  );
  appendGitHubOutput("calendar_added", String(result.calendarAddedIds.length));

  const summaryLines = [
    `## TaxBreaks.in Statutory Sync (${result.run.completed_at.slice(0, 10)})`,
    `- **Engine:** ${result.run.analysis_engine} | **Sources OK:** ${result.run.sources_ok}/${result.run.sources_total}`,
    `- **New official notices:** ${result.newItems.length} | **PDFs extracted:** ${result.run.pdfs_extracted}`,
    `- **Auto-applied deadline extensions:** ${result.run.auto_applied_deadlines}`,
    `- **Calendar rollover entries added:** ${result.calendarAddedIds.length}`,
    `- **Monitored portal/PDF changes:** ${result.watchlistChangedNames.length}`,
    `- **New clashes / statutory math alerts:** ${result.newClashes.length}`,
  ];

  if (result.newClashes.length > 0) {
    summaryLines.push("", "### Active Clashes / Statutory Reviews");
    for (const c of result.newClashes) {
      summaryLines.push(`- [${c.kind}] **${c.title}**: ${c.summary}`);
    }
  }

  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    fs.appendFileSync(summaryPath, summaryLines.join("\n") + "\n", "utf-8");
  }

  if (needsReview && process.env.SYNC_REVIEW_BODY_FILE) {
    fs.writeFileSync(
      process.env.SYNC_REVIEW_BODY_FILE,
      summaryLines.join("\n") + "\n",
      "utf-8"
    );
  }

  console.log(
    `Sync complete: +${result.newItems.length} official notices, ${result.run.pdfs_extracted} PDFs extracted, ${result.run.auto_applied_deadlines} deadline extensions, ${result.newClashes.length} new clashes, sources=${result.run.sources_ok}/${result.run.sources_total}.`
  );
}

main();
