"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, FileArchive, FileText } from "lucide-react";

function subscribeNoop() {
  return () => {};
}

export function BreakAgentLinks({
  slug,
  fallbackOrigin,
  recommendedSkillSlug,
  recommendedSkillTitle,
}: {
  slug: string;
  fallbackOrigin: string;
  recommendedSkillSlug?: string;
  recommendedSkillTitle?: string;
}) {
  const [copied, setCopied] = useState(false);

  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => fallbackOrigin
  );

  const mdUrl = `${origin}/breaks/${slug}.md`;
  const agentPrompt = `Read this Tax Year 2026–27 statutory guide (${mdUrl}) including its official Gazette/CBDT source links. Ask me ONLY the eligibility/limit questions needed for my numbers below, verify regime eligibility (New vs Old), and calculate my maximum tax benefit.\n\nMY DATA (REPLACE BRACKETS — DO NOT PASTE PAN/AADHAAR):\n- Entity & Residency: [Resident Individual / NRI / HUF / MSME / LLP / Pvt Ltd]\n- Regime Preference: [Undecided / New Regime / Old Regime]\n- Relevant Amount / Claim: [₹ ENTER AMOUNT HERE]`;
  const claudeHref = `https://claude.ai/new?q=${encodeURIComponent(agentPrompt)}`;
  const chatgptHref = `https://chatgpt.com/?q=${encodeURIComponent(agentPrompt)}`;
  const geminiHref = `https://gemini.google.com/app?q=${encodeURIComponent(agentPrompt)}`;

  async function copyCustom() {
    try {
      await navigator.clipboard.writeText(agentPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="bg-white border border-[#e4dccf] rounded-lg p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[#57534e] mb-3">
        Check eligibility with your AI
      </h2>
      <div className="flex flex-col gap-2 text-xs font-medium">
        <button
          type="button"
          onClick={copyCustom}
          className="px-3 py-2 rounded bg-[#141413] text-white hover:bg-[#2a2a28] flex items-center justify-between cursor-pointer"
        >
          <span>{copied ? "Fill-in prompt copied" : "Copy fill-in AI prompt"}</span>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#4ade80]" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
        <a
          href={claudeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded border border-[#e4dccf] hover:bg-[#f3ede2] flex items-center justify-between"
        >
          <span>Open in Claude</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#57534e]" />
        </a>
        <a
          href={chatgptHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded border border-[#e4dccf] hover:bg-[#f3ede2] flex items-center justify-between"
        >
          <span>Open in ChatGPT</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#57534e]" />
        </a>
        <a
          href={geminiHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded border border-[#e4dccf] hover:bg-[#f3ede2] flex items-center justify-between"
        >
          <span>Open in Gemini</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#57534e]" />
        </a>
        <Link
          href={`/breaks/${slug}.md`}
          className="px-3 py-2 rounded border border-[#e4dccf] hover:bg-[#f3ede2] flex items-center justify-between"
        >
          <span>Raw Markdown (.md)</span>
          <FileText className="w-3.5 h-3.5 text-[#57534e]" />
        </Link>
        {recommendedSkillSlug && (
          <a
            href={`/skills/${recommendedSkillSlug}.zip`}
            download={`${recommendedSkillSlug}.zip`}
            className="px-3 py-2 rounded border border-[#f5c6c0] bg-[#fdf2f0] text-[#a83226] hover:bg-[#fbe5e1] flex items-center justify-between gap-2"
          >
            <span className="text-left leading-snug">
              Download Skill ({recommendedSkillTitle ?? recommendedSkillSlug})
            </span>
            <FileArchive className="w-3.5 h-3.5 shrink-0" />
          </a>
        )}
      </div>
    </div>
  );
}
