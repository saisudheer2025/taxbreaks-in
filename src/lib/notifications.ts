import { stripCrlf } from "./tokens";
import type { ClashRecord, SyncRunRecord } from "./live-types";

export async function dispatchUrgentOwnerAlerts(params: {
  newClashes: ClashRecord[];
  criticalTitles: string[];
  siteUrl: string;
}): Promise<{ emailSent: boolean; githubIssueCreated: boolean }> {
  const { newClashes, criticalTitles, siteUrl } = params;
  if (newClashes.length === 0 && criticalTitles.length === 0) {
    return { emailSent: false, githubIssueCreated: false };
  }

  let emailSent = false;
  let githubIssueCreated = false;

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const ownerEmail = process.env.OWNER_ALERT_EMAIL;

  if (resendKey && fromEmail && ownerEmail) {
    try {
      const lines = [
        "TaxBreaks.in Automated Statutory Alert",
        "",
        ...(newClashes.length > 0
          ? [
              `Active Clashes / Conflicts Detected (${newClashes.length}):`,
              ...newClashes.map((c) => `• [${c.kind}] ${c.title}: ${c.summary}`),
              "",
            ]
          : []),
        ...(criticalTitles.length > 0
          ? [
              `High-Impact Statutory Notices (${criticalTitles.length}):`,
              ...criticalTitles.map((t) => `• ${t}`),
              "",
            ]
          : []),
        `Review live status: ${siteUrl}/updates`,
      ];

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: stripCrlf(fromEmail),
          to: [stripCrlf(ownerEmail)],
          subject: stripCrlf(
            `[TaxBreaks.in Alert] ${newClashes.length} clash(es), ${criticalTitles.length} statutory notice(s)`
          ),
          text: lines.join("\n"),
        }),
      });
      emailSent = res.ok;
    } catch (err) {
      console.warn(`[notifications] Resend urgent alert failed: ${(err as Error).message}`);
    }
  }

  const githubRepo = process.env.GITHUB_REPO;
  const githubToken = process.env.GITHUB_TOKEN;
  if (githubRepo && githubToken) {
    try {
      const body = [
        "### Automated Statutory Clash / Amendment Alert",
        "",
        ...newClashes.map(
          (c) => `- **${c.title}** (\`${c.kind}\`): ${c.summary}`
        ),
        ...criticalTitles.map((t) => `- **Notice:** ${t}`),
        "",
        `Live tracker: ${siteUrl}/updates`,
      ].join("\n");

      const res = await fetch(
        `https://api.github.com/repos/${githubRepo}/issues`,
        {
          method: "POST",
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${githubToken}`,
            "Content-Type": "application/json",
            "User-Agent": "TaxBreaks-Automation",
          },
          body: JSON.stringify({
            title: `[Urgent Statutory Alert] ${newClashes[0]?.title || criticalTitles[0] || "Review Required"}`.slice(0, 120),
            body,
          }),
        }
      );
      githubIssueCreated = res.ok;
    } catch (err) {
      console.warn(`[notifications] GitHub urgent issue failed: ${(err as Error).message}`);
    }
  }

  return { emailSent, githubIssueCreated };
}

export async function dispatchWeeklyOwnerDigest(params: {
  runs: SyncRunRecord[];
  activeClashes: ClashRecord[];
  recentUpdatesCount: number;
  extendedDeadlinesCount: number;
  siteUrl: string;
}): Promise<{ emailSent: boolean; githubIssueCreated: boolean }> {
  const { runs, activeClashes, recentUpdatesCount, extendedDeadlinesCount, siteUrl } =
    params;

  const totalOk = runs.reduce((acc, r) => acc + r.sources_ok, 0);
  const totalChecked = runs.reduce((acc, r) => acc + r.sources_total, 0);
  const totalPdfs = runs.reduce((acc, r) => acc + r.pdfs_extracted, 0);

  const reportBody = [
    "TaxBreaks.in — Weekly Statutory Automation Digest",
    "",
    `• Sync runs this week: ${runs.length}`,
    `• Source health checks passed: ${totalOk}/${totalChecked}`,
    `• Official PDFs extracted & verified: ${totalPdfs}`,
    `• New official updates ingested (7d): ${recentUpdatesCount}`,
    `• Auto-applied deadline extensions (7d): ${extendedDeadlinesCount}`,
    `• Active clashes / review items: ${activeClashes.length}`,
    "",
    ...(activeClashes.length > 0
      ? [
          "Items requiring your review:",
          ...activeClashes.map((c) => `- ${c.title}: ${c.summary}`),
          "",
        ]
      : ["No unresolved clashes or broken rules this week."]),
    `Live Updates & Source Health: ${siteUrl}/updates`,
    `Live Calendar: ${siteUrl}/calendar`,
  ].join("\n");

  let emailSent = false;
  let githubIssueCreated = false;

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const ownerEmail = process.env.OWNER_ALERT_EMAIL;
  if (resendKey && fromEmail && ownerEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: stripCrlf(fromEmail),
          to: [stripCrlf(ownerEmail)],
          subject: stripCrlf(
            `TaxBreaks.in Weekly Digest: ${recentUpdatesCount} updates, ${activeClashes.length} clash(es)`
          ),
          text: reportBody,
        }),
      });
      emailSent = res.ok;
    } catch (err) {
      console.warn(`[notifications] Weekly digest email failed: ${(err as Error).message}`);
    }
  }

  const githubRepo = process.env.GITHUB_REPO;
  const githubToken = process.env.GITHUB_TOKEN;
  if (githubRepo && githubToken) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${githubRepo}/issues`,
        {
          method: "POST",
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${githubToken}`,
            "Content-Type": "application/json",
            "User-Agent": "TaxBreaks-Automation",
          },
          body: JSON.stringify({
            title: `TaxBreaks.in Weekly Statutory Digest (${new Date().toISOString().slice(0, 10)})`,
            body: reportBody,
          }),
        }
      );
      githubIssueCreated = res.ok;
    } catch (err) {
      console.warn(`[notifications] Weekly digest GitHub issue failed: ${(err as Error).message}`);
    }
  }

  return { emailSent, githubIssueCreated };
}
