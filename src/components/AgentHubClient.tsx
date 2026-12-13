"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { PROMPT_TEMPLATES } from "@/lib/prompt-templates";
import { useSavedSlugs, useStoredProfile } from "@/lib/storage";

function subscribeNoop() {
  return () => {};
}

export function AgentHubClient({ siteUrl }: { siteUrl: string }) {
  const searchParams = useSearchParams();
  const initialModeSaved = searchParams.get("mode") === "saved";

  const savedSlugs = useSavedSlugs();
  const savedCount = savedSlugs.length;
  const profile = useStoredProfile();

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    PROMPT_TEMPLATES[0].id
  );
  const [useProfileNumbers, setUseProfileNumbers] = useState(true);
  const [includeSavedOnly, setIncludeSavedOnly] = useState(initialModeSaved);
  const [customNotes, setCustomNotes] = useState("");
  const [copied, setCopied] = useState(false);

  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => siteUrl
  );

  const activeTemplate = useMemo(
    () =>
      PROMPT_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
      PROMPT_TEMPLATES[0],
    [selectedTemplateId]
  );

  const promptText = useMemo(
    () =>
      activeTemplate.buildPrompt({
        origin,
        profile,
        useProfileNumbers,
        savedSlugs: includeSavedOnly ? savedSlugs : [],
        customNotes: customNotes.trim(),
      }),
    [
      activeTemplate,
      origin,
      profile,
      useProfileNumbers,
      includeSavedOnly,
      savedSlugs,
      customNotes,
    ]
  );

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  function downloadWorksheet() {
    const blob = new Blob([promptText + "\n"], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taxcode-india-${activeTemplate.id}-prompt.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#92400e] shrink-0 mt-0.5" />
        <div className="text-xs text-[#78350f] leading-relaxed">
          <strong>Strict privacy rule before using any external AI:</strong> Never paste your{" "}
          <strong>PAN, Aadhaar, bank account numbers, employer TAN, or home address</strong>. Keep figures anonymized—all pre-fills here run locally inside your browser.
        </div>
      </div>

      {/* 8-Scenario Selector Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Choose a Bring-Your-Own-Data Prompt Workflow (8 Scenarios)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {PROMPT_TEMPLATES.map((tpl) => {
            const active = tpl.id === activeTemplate.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#141413] text-white border-[#141413]"
                    : "bg-white text-[#141413] border-[#e3ddd3] hover:border-[#c23b22]"
                }`}
              >
                <p className="text-xs font-semibold">{tpl.shortTitle}</p>
                <p
                  className={`text-[11px] mt-1 line-clamp-2 ${
                    active ? "text-white/75" : "text-[#57534e]"
                  }`}
                >
                  {tpl.audience}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Prompt Builder Panel */}
      <div className="bg-white border border-[#e3ddd3] rounded-lg p-5 space-y-4">
        <div className="border-b border-[#f3ede2] pb-3">
          <h2 className="font-serif-display text-xl sm:text-2xl font-medium text-[#141413]">
            {activeTemplate.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#57534e] mt-1">
            {activeTemplate.description}
          </p>
        </div>

        {/* Customization Controls */}
        <div className="bg-[#f7f6f2] border border-[#e3ddd3] rounded-md p-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#141413]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#c23b22]" />
              Customize with your data:
            </span>

            <label
              htmlFor="agent-prefill-profile"
              className="flex items-center gap-1.5 text-[#141413] cursor-pointer"
            >
              <input
                id="agent-prefill-profile"
                type="checkbox"
                checked={useProfileNumbers}
                onChange={(e) => setUseProfileNumbers(e.target.checked)}
              />
              Pre-fill numbers from my{" "}
              <a href="/compare" className="underline text-[#c23b22]">
                Compare profile
              </a>{" "}
              (or use editable placeholders)
            </label>

            {savedCount > 0 && (
              <label
                htmlFor="agent-saved-only"
                className="flex items-center gap-1.5 text-[#141413] cursor-pointer"
              >
                <input
                  id="agent-saved-only"
                  type="checkbox"
                  checked={includeSavedOnly}
                  onChange={(e) => setIncludeSavedOnly(e.target.checked)}
                />
                Attach my {savedCount} saved break{savedCount === 1 ? "" : "s"}
              </label>
            )}
          </div>

          <label htmlFor="agent-custom-notes" className="block">
            <span className="block text-[11px] font-medium text-[#57534e] mb-1">
              Optional anonymized numbers / Form 16 / AIS / Notice text to embed directly into the prompt:
            </span>
            <textarea
              id="agent-custom-notes"
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder={activeTemplate.extraPlaceholderHint}
              className="w-full p-2.5 text-xs rounded-md border border-[#e3ddd3] bg-white focus:outline-none focus:border-[#141413]"
            />
          </label>
        </div>

        <pre className="p-4 rounded-md bg-[#faf7f2] border border-[#e4dccf] text-xs text-[#1c1917] whitespace-pre-wrap leading-relaxed font-mono max-h-96 overflow-y-auto">
          {promptText}
        </pre>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={copyPrompt}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Copied prompt</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy prompt</span>
              </>
            )}
          </button>

          <a
            href={`https://claude.ai/new?q=${encodeURIComponent(promptText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4]"
          >
            Open in Claude
            <ExternalLink className="w-3 h-3 text-[#57534e]" />
          </a>

          <a
            href={`https://chatgpt.com/?q=${encodeURIComponent(promptText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4]"
          >
            Open in ChatGPT
            <ExternalLink className="w-3 h-3 text-[#57534e]" />
          </a>

          <a
            href={`https://gemini.google.com/app?q=${encodeURIComponent(promptText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4]"
          >
            Open in Gemini
            <ExternalLink className="w-3 h-3 text-[#57534e]" />
          </a>

          <button
            type="button"
            onClick={downloadWorksheet}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#57534e]" />
            <span>Download .md worksheet</span>
          </button>
        </div>
      </div>
    </div>
  );
}
