import fs from "fs";
import path from "path";
import { ExternalLink, RefreshCw } from "lucide-react";
import { loadAllBreaks, loadOfficialUpdates } from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { UpdatesExplorerClient } from "@/components/UpdatesExplorerClient";

export const metadata = {
  title: "Official CBDT Circulars, Notifications & Statutory Updates",
  description:
    "Chronological statutory feed synchronized from Government of India sources (CBDT, PIB Finance, e-Gazette, India Code) mapped to impacted tax breaks.",
  alternates: { canonical: "/updates" },
};

interface WatchlistEntry {
  id: string;
  name: string;
  url: string;
  last_status: number | null;
  content_sha256: string | null;
  last_checked_at: string;
}

function loadWatchlist(): WatchlistEntry[] {
  const filePath = path.join(
    process.cwd(),
    "content",
    "updates",
    "source-watchlist.json"
  );
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as WatchlistEntry[];
}

export default function UpdatesPage() {
  const updates = loadOfficialUpdates();
  const breaks = loadAllBreaks();
  const watchlist = loadWatchlist();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            Official Source Tracker
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
            CBDT updates, circulars & notifications
          </h1>
          <p className="text-sm text-[#57534e] mt-2 max-w-2xl">
            Checked daily against official CBDT circulars, notifications, and Government of India portals, and linked directly to the tax breaks they affect.
          </p>
        </div>

        <a
          href="/updates.json"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2] shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#a83226]" />
          <span>Data feed (JSON)</span>
        </a>
      </div>

      <UpdatesExplorerClient updates={updates} breaks={breaks} />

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
