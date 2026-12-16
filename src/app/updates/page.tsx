import Link from "next/link";
import { AlertTriangle, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { getLiveAutomationState, loadAllBreaks } from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { UpdatesExplorerClient } from "@/components/UpdatesExplorerClient";

export const revalidate = 900;

export const metadata = {
  title: "Official CBDT Circulars, Notifications & Statutory Updates",
  description:
    "Real-time statutory feed synchronized from Government of India sources (CBDT, PIB, RBI, e-Gazette) with PDF extraction and internet clash detection.",
  alternates: { canonical: "/updates" },
};

export default async function UpdatesPage() {
  const liveState = await getLiveAutomationState();
  const breaks = loadAllBreaks();
  const updates = liveState.updates;
  const watchlist = liveState.watchlist;
  const latestRun = liveState.sync_runs[0];
  const activeClashes = liveState.clashes.filter((c) => c.status === "active");
  const lastSyncDate =
    latestRun?.completed_at.slice(0, 10) ??
    watchlist
      .map((w) => w.last_checked_at)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .pop() ??
    null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            Live Official Source Tracker
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
            CBDT updates, circulars & notifications
          </h1>
          <p className="text-sm text-[#57534e] mt-2 max-w-2xl">
            Continuously synced from official CBDT, PIB, RBI, and e-Gazette feeds, cross-checked against Indian tax news, and linked directly to affected tax breaks.
          </p>
          {lastSyncDate && (
            <p className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] text-[11px] font-medium text-[#166534] whitespace-nowrap">
              <RefreshCw className="w-3 h-3" />
              <span>
                Auto-synced continuously · Last checked {formatIndiaDate(lastSyncDate)}
              </span>
            </p>
          )}
        </div>

        <a
          href="/api/v1/updates"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2] shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#a83226]" />
          <span>Live JSON feed</span>
        </a>
      </div>

      {/* Live Sync Telemetry Strip */}
      {latestRun && (
        <section
          aria-label="Latest Automated Sync Run"
          className="bg-white border border-[#e4dccf] rounded-lg p-4 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs"
        >
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#57534e]">
              Last Run ({latestRun.region})
            </p>
            <p className="font-semibold text-[#1c1917] mt-0.5 tabular-nums">
              {formatIndiaDate(latestRun.completed_at.slice(0, 10))}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#57534e]">
              Sources Online
            </p>
            <p className="font-semibold text-[#166534] mt-0.5 tabular-nums">
              {latestRun.sources_ok} / {latestRun.sources_total}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#57534e]">
              PDFs Extracted
            </p>
            <p className="font-semibold text-[#1c1917] mt-0.5 tabular-nums">
              {latestRun.pdfs_extracted}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#57534e]">
              Deadlines Extended
            </p>
            <p className="font-semibold text-[#1c1917] mt-0.5 tabular-nums">
              {latestRun.auto_applied_deadlines}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#57534e]">
              Verification Engine
            </p>
            <p className="font-semibold text-[#1c1917] mt-0.5">
              {latestRun.analysis_engine === "ai-gateway"
                ? "AI + Official PDF"
                : latestRun.analysis_engine === "mixed"
                  ? "AI + Deterministic PDF"
                  : "Deterministic PDF"}
            </p>
          </div>
        </section>
      )}

      {/* Active Source Clashes & Statutory Review Alerts */}
      {activeClashes.length > 0 && (
        <section className="bg-[#fef2f2] border border-[#fecaca] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#991b1b]">
            <AlertTriangle className="w-4 h-4" />
            <span>Active Source Clashes &amp; Pending Statutory Reviews ({activeClashes.length})</span>
          </div>
          <div className="divide-y divide-[#fecaca]">
            {activeClashes.map((c) => (
              <div key={c.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#1c1917]">{c.title}</span>
                  <span className="px-1.5 py-0.5 rounded bg-white border border-[#fecaca] text-[#991b1b] text-[10px] font-medium">
                    {c.kind.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="text-[#57534e]">{c.summary}</p>
                {c.impacted_slugs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {c.impacted_slugs.slice(0, 4).map((slug) => (
                      <Link
                        key={slug}
                        href={`/breaks/${slug}`}
                        className="text-[11px] px-2 py-0.5 rounded bg-white text-[#991b1b] border border-[#fecaca] hover:underline"
                      >
                        {slug}
                      </Link>
                    ))}
                  </div>
                )}
                {c.secondary_refs.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {c.secondary_refs.map((sr) => (
                      <a
                        key={sr.url}
                        href={sr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[#991b1b] underline"
                      >
                        {sr.source}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <UpdatesExplorerClient updates={updates} breaks={breaks} />

      {liveState.source_health.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
            Live Feed &amp; Cross-Check Health
          </h2>
          <div className="bg-white border border-[#e4dccf] rounded-lg overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f3ede2]/70 border-b border-[#e4dccf] uppercase tracking-wider text-[#57534e]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Feed / Regulator</th>
                  <th className="px-4 py-2.5 font-semibold">Role</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Items / Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ede2]">
                {liveState.source_health.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-2.5 font-medium text-[#1c1917]">
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#a83226] underline"
                      >
                        {s.name}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="px-4 py-2.5 text-[#57534e]">
                      {s.kind === "primary_rss"
                        ? "Primary GoI RSS"
                        : s.kind === "secondary_rss"
                          ? "Internet Cross-Check"
                          : "Primary Statute PDF"}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap px-1.5 py-0.5 rounded font-medium ${
                          s.status === 200
                            ? "bg-[#f0fdf4] text-[#166534]"
                            : "bg-[#fffbeb] text-[#92400e]"
                        }`}
                      >
                        {s.status === 200 && <CheckCircle2 className="w-3 h-3" />}
                        {s.status === 200 ? "Online (200)" : `HTTP ${s.status}`}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-[#57534e]">
                      {s.items_fetched} · {formatIndiaDate(s.last_checked_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {watchlist.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
            Monitored Official Primary Portals
          </h2>
          <div className="bg-white border border-[#e4dccf] rounded-lg overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f3ede2]/70 border-b border-[#e4dccf] uppercase tracking-wider text-[#57534e]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Official Source</th>
                  <th className="px-4 py-2.5 font-semibold">Availability</th>
                  <th className="px-4 py-2.5 font-semibold">Snapshot ID</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Last Checked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ede2]">
                {watchlist.map((w) => (
                  <tr key={w.id}>
                    <td className="px-4 py-2.5 font-medium text-[#1c1917]">
                      <a
                        href={w.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#a83226] underline"
                      >
                        {w.name}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="px-4 py-2.5 tabular-nums">
                      <span
                        className={`inline-block whitespace-nowrap px-1.5 py-0.5 rounded font-medium ${
                          w.last_status === 200
                            ? "bg-[#f0fdf4] text-[#166534]"
                            : "bg-[#fffbeb] text-[#92400e]"
                        }`}
                      >
                        {w.last_status === 200 ? "Verified online" : (w.last_status ?? "Pending")}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[#57534e]">
                      {w.content_sha256 || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-[#57534e]">
                      {formatIndiaDate(w.last_checked_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
