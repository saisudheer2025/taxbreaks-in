"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileArchive,
  Search,
  ShieldCheck,
  Terminal,
  AlertTriangle,
} from "lucide-react";
import type { SkillCategory, TaxAgentSkill } from "@/lib/skills";
import { createZipArchive } from "@/lib/zip";

export interface ProvisionMicroSkillSummary {
  slug: string;
  title: string;
  summary: string;
  plainEnglish?: string;
  act2025Section: string;
  act1961Section?: string;
  officialSourceUrl: string;
  topics: string[];
  entityTypes: string[];
  whoQualifies: string[];
  howToClaim: string[];
  watchOutFor: string[];
  workedExample?: string;
}

type PlatformTab = "claude" | "chatgpt_gemini" | "cli";
type LibraryScope = "curated" | "provisions";

const CATEGORIES: Array<"All" | SkillCategory> = [
  "All",
  "Core Orchestrator",
  "Layoff & Transitions",
  "Tax Calculations",
  "Filing & QA",
];

function buildMicroSkillFiles(p: ProvisionMicroSkillSummary) {
  const safeName = p.slug.slice(0, 60).replace(/[^a-z0-9-]/g, "-");
  const desc = `${p.title} (${p.act2025Section}${p.act1961Section ? ` / ${p.act1961Section}` : ""}) for Indian Tax Year 2026-27.`.slice(
    0,
    1000
  );

  const bodyLines = [
    `# ${p.title}`,
    "",
    `**Governing Law:** ${p.act2025Section}${p.act1961Section ? ` (1961 Act equivalent: ${p.act1961Section})` : ""} — Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027).`,
    `**Primary Source:** ${p.officialSourceUrl}`,
    "",
    "## Plain-English Rule",
    p.plainEnglish || p.summary,
    "",
    "## Who Qualifies",
    ...(p.whoQualifies.length > 0
      ? p.whoQualifies.map((w) => `- ${w}`)
      : ["- Refer to statutory source above for eligibility checks."]),
    "",
    "## How to Claim / Comply",
    ...(p.howToClaim.length > 0
      ? p.howToClaim.map((h) => `- ${h}`)
      : ["- Reconcile against Form 130/16, AIS Form 168, and Form 26AS before filing."]),
  ];

  if (p.watchOutFor.length > 0) {
    bodyLines.push("", "## Guardrails & Traps", ...p.watchOutFor.map((w) => `- ${w}`));
  }
  if (p.workedExample) {
    bodyLines.push("", "## Worked Example", p.workedExample);
  }
  bodyLines.push(
    "",
    "## Mandatory Iron Rules",
    "- Never ask for or echo PAN, TAN, Aadhaar, or bank account numbers.",
    "- Delegate exact slab, rebate (Sec 156), and surcharge math to TaxBreaks.in `/compare` or `npm run tax:cli -- compare-regimes`.",
    "- Remind the user that Pay, Submit, and e-Verify on incometax.gov.in always remain theirs."
  );

  const plainInstructions = bodyLines.join("\n");
  const skillMarkdown = [
    "---",
    `name: ${safeName}`,
    `description: ${JSON.stringify(desc)}`,
    "license: MIT",
    "---",
    "",
    plainInstructions,
    "",
  ].join("\n");

  return { safeName, skillMarkdown, plainInstructions };
}

export function SkillsLibraryClient({
  skills,
  provisions,
}: {
  skills: TaxAgentSkill[];
  provisions: ProvisionMicroSkillSummary[];
}) {
  const [scope, setScope] = useState<LibraryScope>("curated");
  const [selectedCategory, setSelectedCategory] = useState<"All" | SkillCategory>("All");
  const [platformTab, setPlatformTab] = useState<PlatformTab>("claude");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredCurated = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skills.filter((s) => {
      if (selectedCategory !== "All" && s.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [skills, selectedCategory, searchQuery]);

  const filteredProvisions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = !q
      ? provisions.slice(0, 30)
      : provisions
          .filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.slug.toLowerCase().includes(q) ||
              p.act2025Section.toLowerCase().includes(q) ||
              (p.act1961Section ?? "").toLowerCase().includes(q) ||
              p.topics.some((t) => t.toLowerCase().includes(q)) ||
              p.entityTypes.some((e) => e.toLowerCase().includes(q))
          )
          .slice(0, 48);
    return list;
  }, [provisions, searchQuery]);

  async function copyText(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2000);
    } catch {
      // ignore
    }
  }

  function downloadProvisionZip(p: ProvisionMicroSkillSummary) {
    const { safeName, skillMarkdown } = buildMicroSkillFiles(p);
    const bytes = createZipArchive([
      { path: `${safeName}/SKILL.md`, content: skillMarkdown },
    ]);
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadTextFile(filename: string, content: string) {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Architecture & Honest Proof Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#e3ddd3] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#166534]">
            <ShieldCheck className="w-4 h-4" />
            The AI reads & interviews. Tested TypeScript computes every rupee.
          </div>
          <p className="text-xs text-[#44403c] leading-relaxed">
            Every skill separates document reading from arithmetic. LLMs read Form 130/16, AIS Form 168, and layoff settlement PDFs, then either invoke{" "}
            <code className="px-1 py-0.5 rounded bg-[#efece4] text-[11px]">
              npm run tax:cli
            </code>{" "}
            locally or route you to{" "}
            <Link href="/compare" className="underline font-medium text-[#141413]">
              TaxCode Compare
            </Link>{" "}
            so zero slab, rebate, or marginal-relief math is ever guessed.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-2.5">
              <p className="text-lg font-semibold text-[#141413] tabular-nums">
                {skills.length}
              </p>
              <p className="text-[11px] text-[#57534e]">Curated calc & transition skills</p>
            </div>
            <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-2.5">
              <p className="text-lg font-semibold text-[#141413] tabular-nums">
                {provisions.length}
              </p>
              <p className="text-[11px] text-[#57534e]">Statutory micro-skills</p>
            </div>
            <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-2.5">
              <p className="text-lg font-semibold text-[#141413] tabular-nums">
                2,500+
              </p>
              <p className="text-[11px] text-[#57534e]">Golden &amp; seeded fuzz checks</p>
            </div>
            <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-2.5">
              <p className="text-lg font-semibold text-[#141413] tabular-nums">
                ₹0 / 0 PII
              </p>
              <p className="text-[11px] text-[#57534e]">MIT open source, zero data sent</p>
            </div>
          </div>
        </div>

        <div className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#92400e]">
            <AlertTriangle className="w-4 h-4" />
            Privacy & Scope Boundaries (Read Honestly)
          </div>
          <ul className="text-xs text-[#78350f] space-y-1.5 leading-relaxed">
            <li>
              <strong>What stays 100% local:</strong> All{" "}
              <code className="px-1 rounded bg-white/70">@tax-engine/core</code> CLI & web math. Our validator rejects PAN, TAN, formatted Aadhaar, and <code className="px-1 rounded bg-white/70">&quot;AY 2027-28&quot;</code> inputs before running.
            </li>
            <li>
              <strong>What leaves if you paste into web LLMs:</strong> Anything pasted into Claude.ai, ChatGPT, or Gemini is processed by that AI provider—redact identifiers into <code className="px-1 rounded bg-white/70">EMPLOYER-01</code> aliases first.
            </li>
            <li>
              <strong>Out of scope & human sign-off:</strong> Transfer pricing audits (<code className="px-1 rounded bg-white/70">s.172</code>), scrutiny notices, and final portal acts (<strong>Pay, Submit, e-Verify</strong>) belong strictly to you or your CA.
            </li>
          </ul>
        </div>
      </section>

      {/* Platform Switcher + Quick Terminal Install */}
      <section className="bg-white border border-[#e3ddd3] rounded-lg p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-lg font-medium text-[#141413]">
              1. Pick your AI platform to format every export
            </h2>
            <p className="text-xs text-[#57534e] mt-0.5">
              Follows each platform’s native guideline: Claude <code>.zip</code> Upload, ChatGPT/Gemini System Instructions, or Terminal CLI Plugins.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Target LLM format"
            className="grid grid-cols-1 sm:inline-grid sm:grid-cols-3 rounded-lg border border-[#e3ddd3] bg-[#faf7f2] p-1 gap-1 shrink-0"
          >
            {(
              [
                { id: "claude", label: "Claude.ai (.zip)" },
                { id: "chatgpt_gemini", label: "ChatGPT & Gemini" },
                { id: "cli", label: "Claude Code · CLI" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={platformTab === tab.id}
                onClick={() => setPlatformTab(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  platformTab === tab.id
                    ? "bg-[#141413] text-white"
                    : "text-[#57534e] hover:text-[#141413]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md bg-[#faf7f2] border border-[#e4dccf] p-3.5 text-xs text-[#44403c]">
          {platformTab === "claude" && (
            <p>
              <strong>How to use in Claude (Web / Desktop):</strong> Click{" "}
              <strong>Download Claude .zip</strong> on any skill below → open{" "}
              <strong>Claude → Customize → Skills → + Create skill → Upload a skill</strong> and upload the{" "}
              <code>.zip</code> file. Each archive packs <code>&lt;skill&gt;/SKILL.md</code> plus any companion{" "}
              <code>references/</code> and <code>assets/</code>.
            </p>
          )}
          {platformTab === "chatgpt_gemini" && (
            <p>
              <strong>How to use in ChatGPT Custom GPTs / Gemini Gems:</strong> Click{" "}
              <strong>Copy System Instructions</strong> (stripped of YAML frontmatter cleanly) and paste into{" "}
              <strong>Instructions</strong>, then attach{" "}
              <a href="/breaks.json" className="underline font-medium">
                /breaks.json
              </a>{" "}
              or click <strong>Download .md</strong> to upload as Knowledge.
            </p>
          )}
          {platformTab === "cli" && (
            <div className="space-y-2">
              <p>
                <strong>Local-first zero-network install + deterministic TypeScript engine:</strong>
              </p>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <code className="bg-white border border-[#e4dccf] px-2.5 py-1.5 rounded">
                  powershell -ExecutionPolicy Bypass -File .\install.ps1
                </code>
                <code className="bg-white border border-[#e4dccf] px-2.5 py-1.5 rounded">
                  ./install.sh
                </code>
                <code className="bg-white border border-[#e4dccf] px-2.5 py-1.5 rounded">
                  npm run tax:cli -- self-test
                </code>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Search & Scope Bar */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:inline-flex sm:flex-row rounded-lg border border-[#e3ddd3] bg-white p-1 gap-1">
            <button
              type="button"
              onClick={() => setScope("curated")}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                scope === "curated"
                  ? "bg-[#c23b22] text-white"
                  : "text-[#57534e] hover:text-[#141413]"
              }`}
            >
              Curated Skill Packs ({skills.length})
            </button>
            <button
              type="button"
              onClick={() => setScope("provisions")}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                scope === "provisions"
                  ? "bg-[#c23b22] text-white"
                  : "text-[#57534e] hover:text-[#141413]"
              }`}
            >
              All {provisions.length} Provision Micro-Skills
            </button>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#78716c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="skills-search-input"
              name="skillsSearch"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                scope === "curated"
                  ? "Search layoff, OPC, HRA, surcharge..."
                  : "Search all 412 provisions (Sec 19, 58, OPC...)"
              }
              aria-label="Search tax skills"
              className="w-full min-h-[38px] pl-9 pr-3 py-2 text-xs rounded-md border border-[#e3ddd3] bg-white focus:outline-none focus:border-[#141413]"
            />
          </div>
        </div>

        {scope === "curated" && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] inline-flex items-center px-3 py-1.5 text-xs rounded-full border cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#141413] text-white border-[#141413]"
                      : "bg-white text-[#57534e] border-[#e3ddd3] hover:border-[#141413]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCurated.map((skill) => {
                const isExpanded = expandedId === skill.name;
                const copyKey = `${skill.name}-${platformTab}`;
                const isCopied = copiedId === copyKey;
                const payloadToCopy =
                  platformTab === "chatgpt_gemini"
                    ? skill.plainInstructions
                    : platformTab === "cli"
                      ? skill.cliHint
                      : skill.markdown;

                return (
                  <article
                    key={skill.name}
                    className="bg-white border border-[#e3ddd3] rounded-lg p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#faf7f2] border border-[#e4dccf] text-[#c23b22] whitespace-nowrap">
                          {skill.category}
                        </span>
                        <code className="text-[11px] text-[#57534e] truncate max-w-full">
                          {skill.name}
                        </code>
                      </div>

                      <h3 className="text-base font-semibold text-[#141413] leading-snug">
                        {skill.title}
                      </h3>

                      <p className="text-xs text-[#57534e] leading-relaxed">
                        {skill.description}
                      </p>

                      {skill.companionFiles.length > 0 && (
                        <p className="text-[11px] text-[#78716c]">
                          Includes {skill.companionFiles.length} companion file
                          {skill.companionFiles.length === 1 ? "" : "s"}:{" "}
                          <code className="text-[10px]">
                            {skill.companionFiles.map((c) => c.relativePath).join(", ")}
                          </code>
                        </p>
                      )}

                      {platformTab === "cli" && (
                        <pre className="p-2.5 rounded bg-[#faf7f2] border border-[#e4dccf] text-[11px] font-mono text-[#1c1917] overflow-x-auto">
                          {skill.cliHint}
                        </pre>
                      )}
                    </div>

                    <div className="space-y-2.5 pt-3 border-t border-[#efece4]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {platformTab === "claude" && (
                          <a
                            href={skill.zipPath}
                            download={`${skill.name}.zip`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#c23b22] text-white hover:bg-[#a6311b] whitespace-nowrap shrink-0"
                          >
                            <FileArchive className="w-3.5 h-3.5 shrink-0" />
                            <span>Claude .zip</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => copyText(copyKey, payloadToCopy)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#4ade80] shrink-0" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {platformTab === "chatgpt_gemini"
                                  ? "Copy Instructions"
                                  : platformTab === "cli"
                                    ? "Copy CLI"
                                    : "Copy SKILL.md"}
                              </span>
                            </>
                          )}
                        </button>

                        <a
                          href={skill.downloadPath}
                          download={`${skill.name}-SKILL.md`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] text-[#1c1917] whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-[#57534e] shrink-0" />
                          <span>.md</span>
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : skill.name)
                          }
                          className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#57534e] hover:text-[#141413] ml-auto whitespace-nowrap shrink-0 cursor-pointer"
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
                        <pre className="p-3 rounded bg-[#faf7f2] border border-[#e4dccf] text-[11px] font-mono whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto text-[#1c1917]">
                          {platformTab === "chatgpt_gemini"
                            ? skill.plainInstructions
                            : skill.markdown}
                        </pre>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {scope === "provisions" && (
          <div className="space-y-3">
            <p className="text-xs text-[#57534e]">
              Showing {filteredProvisions.length} of {provisions.length} verified provisions (search by section, topic, entity, or keyword). Every card exports a live Claude <code>.zip</code>, ChatGPT/Gemini instructions, or raw <code>.md</code> file.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredProvisions.map((p) => {
                const files = buildMicroSkillFiles(p);
                const copyKey = `micro-${p.slug}-${platformTab}`;
                const isCopied = copiedId === copyKey;
                return (
                  <article
                    key={p.slug}
                    className="bg-white border border-[#e3ddd3] rounded-lg p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#c23b22]">
                          {p.act2025Section}
                        </span>
                        {p.act1961Section && (
                          <span className="text-[#78716c]">
                            1961: {p.act1961Section}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-[#141413]">
                        <Link href={`/breaks/${p.slug}`} className="hover:underline">
                          {p.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#57534e] leading-relaxed">
                        {p.plainEnglish || p.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#efece4]">
                      <button
                        type="button"
                        onClick={() => downloadProvisionZip(p)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#c23b22] text-white hover:bg-[#a6311b] cursor-pointer"
                      >
                        <FileArchive className="w-3.5 h-3.5" />
                        <span>Claude .zip</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            copyKey,
                            platformTab === "chatgpt_gemini"
                              ? files.plainInstructions
                              : files.skillMarkdown
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#141413] text-white hover:bg-[#2a2a28] cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>
                              {platformTab === "chatgpt_gemini"
                                ? "Copy Instructions"
                                : "Copy SKILL.md"}
                            </span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(`${files.safeName}-SKILL.md`, files.skillMarkdown)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] text-[#1c1917] cursor-pointer"
                      >
                        <Download className="w-3 h-3 text-[#57534e]" />
                        <span>.md</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="text-xs text-[#57534e] flex flex-wrap items-center gap-3 pt-2 border-t border-[#e4dccf]">
        <Terminal className="w-4 h-4 text-[#c23b22]" />
        <span>
          Prefer customizable BYOD prompts with your own profile figures embedded?{" "}
          <Link href="/agent" className="underline font-medium text-[#141413]">
            Open AI Tax Prompt Studio (/agent)
          </Link>
        </span>
      </div>
    </div>
  );
}
