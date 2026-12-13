"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileArchive,
  Terminal,
} from "lucide-react";
import type { TaxAgentSkill } from "@/lib/skills";

export function AgentSkillsPack({ skills }: { skills: TaxAgentSkill[] }) {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  async function handleCopySkill(skill: TaxAgentSkill) {
    try {
      await navigator.clipboard.writeText(skill.markdown);
      setCopiedSlug(skill.name);
      setTimeout(() => {
        setCopiedSlug((curr) => (curr === skill.name ? null : curr));
      }, 2000);
    } catch {
      // ignore
    }
  }

  if (skills.length === 0) return null;

  return (
    <section
      id="skills-library"
      className="bg-white border border-[#e3ddd3] rounded-lg p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#c23b22]">
            Open-Standard Agent Skills (SKILL.md)
          </p>
          <h2 className="font-serif-display text-xl sm:text-2xl font-medium text-[#141413] mt-0.5">
            Downloadable AI Tax Skills for Claude Code, Antigravity, Codex & Cursor
          </h2>
          <p className="text-xs text-[#57534e] mt-1 max-w-3xl leading-relaxed">
            Built for <strong>Tax Year 2026–27 (Income-tax Act, 2025 &amp; Notified Rules, 2026)</strong> with 1961 Act crosswalks, PII redaction rules, zero-LLM-arithmetic guardrails, and Form 16/130–AIS–26AS reconciliation checklists. Save any file into{" "}
            <code className="px-1 py-0.5 bg-[#efece4] rounded text-[11px]">
              .agents/skills/&lt;skill-name&gt;/SKILL.md
            </code>{" "}
            or fetch{" "}
            <a href="/skills.json" className="underline hover:text-[#141413]">
              /skills.json
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/skills"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-md bg-[#c23b22] text-white hover:bg-[#a6311b]"
          >
            Open Full /skills Library (All {skills.length} + 412 Provisions) →
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#faf7f2] border border-[#e4dccf] text-[#57534e]">
            <Terminal className="w-3.5 h-3.5 text-[#c23b22]" />
            {skills.length} modular SKILL.md files
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {skills.map((skill) => {
          const isCopied = copiedSlug === skill.name;
          const isExpanded = expandedSlug === skill.name;

          return (
            <div
              key={skill.name}
              className="rounded-lg border border-[#e4dccf] bg-[#faf7f2] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <code className="text-[11px] font-semibold text-[#c23b22] bg-white px-2 py-0.5 rounded border border-[#e4dccf]">
                    {skill.name}
                  </code>
                  <span className="text-[11px] text-[#78716c]">
                    {skill.lineCount} lines
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-[#141413] leading-snug">
                  {skill.title}
                </h3>

                <p className="text-xs text-[#57534e] leading-relaxed">
                  {skill.description}
                </p>

                {skill.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {skill.highlights.map((h) => (
                      <span
                        key={h}
                        className="text-[10px] px-2 py-0.5 rounded bg-white border border-[#e4dccf] text-[#44403c]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-1 border-t border-[#e4dccf]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopySkill(skill)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28] cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                        <span>Copied SKILL.md</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy SKILL.md</span>
                      </>
                    )}
                  </button>

                  <a
                    href={skill.zipPath}
                    download={`${skill.name}.zip`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#c23b22] text-white hover:bg-[#a6311b]"
                  >
                    <FileArchive className="w-3.5 h-3.5" />
                    <span>Claude .zip</span>
                  </a>

                  <a
                    href={skill.downloadPath}
                    download={`${skill.name}-SKILL.md`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] text-[#1c1917]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#57534e]" />
                    <span>.md</span>
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSlug(isExpanded ? null : skill.name)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#57534e] hover:text-[#141413] ml-auto cursor-pointer"
                  >
                    <span>{isExpanded ? "Hide" : "Preview"}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <pre className="p-3 rounded-md bg-white border border-[#e4dccf] text-[11px] text-[#1c1917] whitespace-pre-wrap leading-relaxed font-mono max-h-72 overflow-y-auto">
                    {skill.markdown}
                  </pre>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
