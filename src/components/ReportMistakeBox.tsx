"use client";

import { useState } from "react";
import { ExternalLink, Flag } from "lucide-react";

export function ReportMistakeBox({
  slug,
  triageConfigured = true,
  githubRepo = null,
}: {
  slug: string;
  triageConfigured?: boolean;
  githubRepo?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMsg("");
    try {
      const res = await fetch("/api/v1/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, details, sourceUrl, website }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMsg(data.error || "Unable to submit correction.");
        return;
      }
      setStatus("sent");
      setMsg(data.message || "Thank you—submitted for review.");
      setDetails("");
      setSourceUrl("");
    } catch {
      setStatus("error");
      setMsg("Network error submitting correction.");
    }
  }

  return (
    <div className="bg-white border border-[#e4dccf] rounded-lg p-4 text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full inline-flex items-center justify-between gap-2 font-medium text-[#57534e] hover:text-[#1c1917] cursor-pointer text-left"
      >
        <span className="inline-flex items-center gap-1.5 leading-snug">
          <Flag className="w-3.5 h-3.5 text-[#a83226] shrink-0" />
          <span>Report a mistake or circular update</span>
        </span>
        <span aria-hidden="true" className="shrink-0">→</span>
      </button>

      {open && !triageConfigured && (
        <div className="mt-3 pt-3 border-t border-[#f3ede2] space-y-2 text-[#57534e]">
          <p className="text-[11px] leading-relaxed">
            Found an outdated CBDT limit or statutory change on <code className="text-[#1c1917]">{slug}</code>?
          </p>
          {githubRepo ? (
            <a
              href={`https://github.com/${githubRepo}/issues/new?labels=tax-correction&title=${encodeURIComponent(
                `Correction on /breaks/${slug}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
            >
              <span>Report on GitHub</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <p className="text-[11px] text-[#78716c]">
              Cross-check against the Primary Official Gazette citation linked above before filing.
            </p>
          )}
        </div>
      )}

      {open && triageConfigured && (
        <form onSubmit={submitReport} className="mt-3 space-y-2.5 pt-3 border-t border-[#f3ede2]">
          <label htmlFor={`rep-details-${slug}`} className="block">
            <span className="block text-[11px] font-medium text-[#1c1917] mb-1">
              What needs updating? (section number, limit, CBDT circular)
            </span>
            <textarea
              id={`rep-details-${slug}`}
              name="details"
              required
              minLength={10}
              maxLength={1000}
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full p-2 text-xs rounded border border-[#e4dccf] bg-[#faf7f2]"
            />
          </label>
          <label htmlFor={`rep-src-${slug}`} className="block">
            <span className="block text-[11px] font-medium text-[#1c1917] mb-1">
              Official source URL (optional)
            </span>
            <input
              id={`rep-src-${slug}`}
              name="sourceUrl"
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://www.incometaxindia.gov.in/..."
              className="w-full px-2 py-1.5 text-xs rounded border border-[#e4dccf] bg-[#faf7f2]"
            />
          </label>
          <input
            id={`rep-web-${slug}`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="px-3 py-1.5 rounded bg-[#1c1917] text-white font-medium cursor-pointer disabled:opacity-50"
          >
            {status === "sending" ? "Submitting..." : "Submit correction"}
          </button>

          {msg && (
            <p
              className={
                status === "sent" ? "text-[#166534]" : "text-[#a83226]"
              }
              role="status"
            >
              {msg}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
