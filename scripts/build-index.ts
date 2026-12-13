import fs from "fs";
import path from "path";
import {
  formatBreakAsMarkdown,
  loadAllBreaks,
  loadCalendarDeadlines,
  loadCapGroups,
  loadOfficialUpdates,
  loadTaxMyths,
} from "../src/lib/content";
import { loadTaxAgentSkills } from "../src/lib/skills";
import { createZipArchive } from "../src/lib/zip";
import { generateIcsCalendar } from "../src/lib/ics";

function main() {
  const publicDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();
  const myths = loadTaxMyths();
  const deadlines = loadCalendarDeadlines();
  const updates = loadOfficialUpdates();
  const skills = loadTaxAgentSkills();
  const capMap = new Map(capGroups.map((g) => [g.id, g]));

  for (const item of breaks) {
    if (item.cap_group_id && !capMap.has(item.cap_group_id)) {
      throw new Error(
        `Break "${item.slug}" references unknown cap_group_id "${item.cap_group_id}"`
      );
    }
  }

  // 1. public/breaks.json
  const payload = {
    schema_version: "2026-27.2",
    jurisdiction: "IN",
    tax_year: "2026-27",
    generated_at: new Date().toISOString(),
    break_count: breaks.length,
    cap_groups: capGroups,
    deadlines,
    myths,
    updates_count: updates.length,
    breaks,
  };
  fs.writeFileSync(
    path.join(publicDir, "breaks.json"),
    JSON.stringify(payload, null, 2),
    "utf-8"
  );

  // 2. public/updates.json
  fs.writeFileSync(
    path.join(publicDir, "updates.json"),
    JSON.stringify(
      {
        schema_version: "2026-27.1",
        generated_at: new Date().toISOString(),
        updates_count: updates.length,
        updates,
      },
      null,
      2
    ),
    "utf-8"
  );

  // 3. public/breaks.md
  const allMd = [
    "# India Income Tax Breaks (Tax Year 2026–27)",
    "",
    `Total verified entries: ${breaks.length} | Covers Income-tax Act, 2025 with 1961 Act cross-references.`,
    "",
    ...breaks.map((b) =>
      formatBreakAsMarkdown(b, b.cap_group_id ? capMap.get(b.cap_group_id) : undefined)
    ),
  ].join("\n\n---\n\n");
  fs.writeFileSync(path.join(publicDir, "breaks.md"), allMd, "utf-8");

  // 4. public/llms.txt
  const llmsTxt = [
    "# TaxBreaks.in — Statutory Tax Break Index (FY 2026–27)",
    "",
    "> Open, source-linked guide to Indian central income tax breaks under the Income-tax Act, 2025 and Finance Act, 2026 (with 1961 Act section cross-references, ITR schedules, and CBDT updates).",
    "",
    "## Machine-Readable Endpoints",
    "- Full catalog (JSON): /breaks.json",
    "- Official CBDT updates & circulars (JSON): /updates.json",
    "- Downloadable AI Agent Skills directory (JSON): /skills.json",
    "- Skills Library Portal (Claude .zip, ChatGPT/Gemini, CLI): /skills",
    "- Full catalog (Markdown): /breaks.md",
    "- Complete LLM full-context text bundle: /llms-full.txt",
    "- Individual break dossier (Markdown): /breaks/<slug>.md",
    "- Statutory deadlines (.ics): /tax-calendar-2026-27.ics",
    "",
    "## Downloadable Agent Skills (SKILL.md + Claude .zip)",
    ...skills.map(
      (s) => `- ${s.downloadPath} | ${s.zipPath} — ${s.title}: ${s.description}`
    ),
    "",
    "## Interactive Tools",
    "- Old vs New Regime + Break-Even Comparator (with ITD Prefill / Broker CSV / Form 16 Import): /compare",
    "- Dedicated Tax Calculators Hub (all 8 standalone tools): /tools",
    "- Advance Tax Instalments & Sec 423-428 Interest Calculator: /tools/advance-tax",
    "- Capital Gains (STCG/LTCG) & Loss Set-Off / Carry-Forward Calculator: /tools/capital-loss",
    "- TDS Rate Finder (Sec 393) & Deduction Estimator: /tools/tds-rates",
    "- Laid-Off Severance, Gratuity, Leave Encashment & EPF Calculator: /tools/layoff-gratuity",
    "- Non-HRA Rent (Sec 134 / 80GG) & Rule 279 HRA Calculator: /tools/rent-80gg",
    "- Residency Status (Sec 6 ROR / RNOR / NRI) Checker: /tools/residency",
    "- MSME 43B(h), LLP Sec 35(e), Domestic Company 22% & 80-IAC Calculators: /tools/business",
    "- Sec 133 (80G) Donation Deduction Calculator: /tools/donations-80g",
    "- Bidirectional 1961 <-> 2025 Act Section Crosswalk: /crosswalk",
    "- Bring-Your-Own-Data LLM Prompt Studio: /agent",
    "- What Changed in FY 2026-27 (IT Act 2025, Finance Act 2026 & Rules 2026): /changes",
    "- Saved List & Shared-Cap Conflict Detector: /saved",
    "- Official CBDT Updates & Circulars: /updates",
    "- Statutory Calendar: /calendar",
    "",
    "## Break Slugs",
    ...breaks.map(
      (b) =>
        `- /breaks/${b.slug}.md — ${b.title} (${b.act_2025_section}${b.act_1961_section ? ` / ${b.act_1961_section}` : ""})`
    ),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(publicDir, "llms.txt"), llmsTxt, "utf-8");

  // 4b. public/llms-full.txt (complete index header + full Markdown catalog for LLM ingestion)
  fs.writeFileSync(
    path.join(publicDir, "llms-full.txt"),
    `${llmsTxt}\n---\n\n${allMd}\n`,
    "utf-8"
  );

  // 5. public/tax-calendar-2026-27.ics
  const ics = generateIcsCalendar(deadlines);
  fs.writeFileSync(
    path.join(publicDir, "tax-calendar-2026-27.ics"),
    ics,
    "utf-8"
  );

  // 6. public/skills/<name>.md, public/skills/<name>.zip & public/skills.json
  const skillsPublicDir = path.join(publicDir, "skills");
  if (!fs.existsSync(skillsPublicDir)) {
    fs.mkdirSync(skillsPublicDir, { recursive: true });
  }
  for (const skill of skills) {
    fs.writeFileSync(
      path.join(skillsPublicDir, `${skill.name}.md`),
      skill.markdown,
      "utf-8"
    );
    const zipBytes = createZipArchive([
      { path: `${skill.name}/SKILL.md`, content: skill.markdown },
      ...skill.companionFiles.map((f) => ({
        path: `${skill.name}/${f.relativePath}`,
        content: f.content,
      })),
    ]);
    fs.writeFileSync(path.join(skillsPublicDir, `${skill.name}.zip`), zipBytes);
  }
  fs.writeFileSync(
    path.join(publicDir, "skills.json"),
    JSON.stringify(
      {
        schema_version: "2026-27.2",
        jurisdiction: "IN",
        tax_year: "2026-27",
        generated_at: new Date().toISOString(),
        skills_count: skills.length,
        skills: skills.map((s) => ({
          name: s.name,
          title: s.title,
          description: s.description,
          category: s.category,
          downloadPath: s.downloadPath,
          zipPath: s.zipPath,
          url: s.downloadPath,
          cliHint: s.cliHint,
          highlights: s.highlights,
          lineCount: s.lineCount,
          companionFiles: s.companionFiles.map((f) => f.relativePath),
        })),
      },
      null,
      2
    ),
    "utf-8"
  );

  console.log(
    `Built static artifacts: ${breaks.length} breaks, ${capGroups.length} cap groups, ${myths.length} myths, ${deadlines.length} deadlines, ${updates.length} official updates, ${skills.length} agent skills.`
  );
}

main();
