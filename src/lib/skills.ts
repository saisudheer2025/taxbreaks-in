import fs from "fs";
import path from "path";
import yaml from "js-yaml";

export interface SkillCompanionFile {
  relativePath: string;
  content: string;
}

export type SkillCategory =
  | "Core Orchestrator"
  | "Layoff & Transitions"
  | "Tax Calculations"
  | "Filing & QA";

export interface TaxAgentSkill {
  name: string;
  title: string;
  description: string;
  category: SkillCategory;
  downloadPath: string;
  zipPath: string;
  cliHint: string;
  highlights: string[];
  lineCount: number;
  markdown: string;
  plainInstructions: string;
  companionFiles: SkillCompanionFile[];
}

const SKILL_DISPLAY_ORDER = [
  "taxcode-india",
  "taxcode-layoff-severance",
  "taxcode-freelancer-opc-startup",
  "taxcode-regime-comparator",
  "taxcode-salary-hra-nps",
  "taxcode-house-property-80gg",
  "taxcode-deductions-pools",
  "taxcode-capital-gains-rollovers",
  "taxcode-surcharge-marginal-relief",
  "taxcode-nri-rnor-dtaa",
  "taxcode-advance-tax-interest",
  "taxcode-business-and-nri-tax",
  "taxcode-regime-and-deductions-audit",
  "taxcode-itr-reconciliation",
  "taxcode-pre-filing-review",
  "taxcode-statutory-sync-and-build",
];

const SKILL_CATEGORIES: Record<string, SkillCategory> = {
  "taxcode-india": "Core Orchestrator",
  "taxcode-layoff-severance": "Layoff & Transitions",
  "taxcode-freelancer-opc-startup": "Layoff & Transitions",
  "taxcode-business-and-nri-tax": "Layoff & Transitions",
  "taxcode-itr-reconciliation": "Filing & QA",
  "taxcode-pre-filing-review": "Filing & QA",
  "taxcode-statutory-sync-and-build": "Filing & QA",
};

const SKILL_CLI_HINTS: Record<string, string> = {
  "taxcode-india": "npm run tax:cli -- self-test",
  "taxcode-layoff-severance":
    "npx tsx scripts/tax-cli.ts layoff-package --file .agents/skills/taxcode-layoff-severance/assets/example-layoff.json",
  "taxcode-freelancer-opc-startup":
    "npx tsx scripts/tax-cli.ts company-200 --json '{\"taxableProfitInr\":2500000,\"turnoverBelow400Cr\":true}'",
  "taxcode-regime-comparator":
    "npx tsx scripts/tax-cli.ts compare-regimes --file .agents/skills/taxcode-india/assets/example-income.json",
  "taxcode-salary-hra-nps":
    "npx tsx scripts/tax-cli.ts hra --json '{\"hraReceivedInr\":360000,\"basicPlusDaInr\":900000,\"annualRentPaidInr\":420000,\"city\":\"Bengaluru\"}'",
  "taxcode-house-property-80gg":
    "npx tsx scripts/tax-cli.ts 80gg --json '{\"totalIncomeBefore80GGInr\":900000,\"annualRentPaidInr\":180000,\"receivesHra\":false,\"ownsHomeAtWorkLocationOrSelfOccupied\":false}'",
  "taxcode-deductions-pools":
    "npx tsx scripts/tax-cli.ts 80g --json '{\"adjustedGrossTotalIncomeInr\":1200000,\"qualifyingDonationInr\":100000,\"deductionPct\":100}'",
  "taxcode-capital-gains-rollovers":
    "npx tsx scripts/tax-cli.ts capital-gains --json '{\"stcgEquity111AInr\":250000,\"ltcgEquity112AInr\":325000,\"unexhaustedBasicExemptionInr\":100000}'",
  "taxcode-surcharge-marginal-relief":
    "npx tsx scripts/tax-cli.ts compare-regimes --file .agents/skills/taxcode-india/assets/example-income.json",
  "taxcode-nri-rnor-dtaa":
    "npx tsx scripts/tax-cli.ts residency --json '{\"daysInIndiaCurrentYear\":95,\"daysInIndiaPrior4Years\":420,\"daysInIndiaPrior7Years\":500,\"nonResidentIn9Of10PriorYears\":true,\"isIndianCitizen\":true,\"leavingForAbroadEmploymentOrShipCrew\":false,\"visitingCitizenOrPio\":true,\"indianSourceIncomeExceeds15L\":true,\"notTaxResidentInAnyOtherCountry\":false}'",
  "taxcode-advance-tax-interest":
    "npx tsx scripts/tax-cli.ts advance-tax --json '{\"estimatedAnnualTaxInr\":260000,\"expectedTdsTcsInr\":20000,\"isPresumptive44ADOr44ADA\":false,\"isResidentSenior60PlusWithNoBusiness\":false}'",
};

function parseFrontmatterAndBody(raw: string): {
  name: string;
  description: string;
  title: string;
  highlights: string[];
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  let name = "";
  let description = "";
  let body = normalized;

  if (match) {
    const meta = (yaml.load(match[1]) as Record<string, unknown>) ?? {};
    name = typeof meta.name === "string" ? meta.name.trim() : "";
    description =
      typeof meta.description === "string" ? meta.description.trim() : "";
    body = match[2].trimStart();
  }

  const h1Match = body.match(/^#\s+(.+)$/m);
  const title = h1Match ? h1Match[1].trim() : name;

  const h2Matches = [...body.matchAll(/^##\s+(?:\d+\.\s*)?(.+)$/gm)];
  const highlights = h2Matches
    .map((m) => m[1].trim())
    .filter(Boolean)
    .slice(0, 4);

  return { name, description, title, highlights, body };
}

function collectCompanionFiles(
  skillDir: string,
  relPrefix = ""
): SkillCompanionFile[] {
  const out: SkillCompanionFile[] = [];
  for (const entry of fs.readdirSync(skillDir, { withFileTypes: true })) {
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    const full = path.join(skillDir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectCompanionFiles(full, rel));
    } else if (rel !== "SKILL.md") {
      out.push({
        relativePath: rel,
        content: fs.readFileSync(full, "utf-8"),
      });
    }
  }
  return out;
}

/**
 * Loads all modular Indian tax AI skills from `.agents/skills/<name>/`
 * as the single source of truth for ZIP/JSON/Markdown exports and the `/skills` + `/agent` UIs.
 */
export function loadTaxAgentSkills(): TaxAgentSkill[] {
  const skillsRoot = path.join(process.cwd(), ".agents", "skills");
  if (!fs.existsSync(skillsRoot)) {
    return [];
  }

  const entries = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());

  const skills: TaxAgentSkill[] = [];

  for (const entry of entries) {
    const skillDir = path.join(skillsRoot, entry.name);
    const skillPath = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(skillPath)) continue;

    const markdown = fs.readFileSync(skillPath, "utf-8");
    const parsed = parseFrontmatterAndBody(markdown);
    const slug = parsed.name || entry.name;
    const companionFiles = collectCompanionFiles(skillDir);

    skills.push({
      name: slug,
      title: parsed.title || slug,
      description: parsed.description,
      category: SKILL_CATEGORIES[slug] ?? "Tax Calculations",
      downloadPath: `/skills/${slug}.md`,
      zipPath: `/skills/${slug}.zip`,
      cliHint:
        SKILL_CLI_HINTS[slug] ??
        "npm run tax:cli -- self-test",
      highlights: parsed.highlights,
      lineCount: markdown.replace(/\r\n/g, "\n").split("\n").length,
      markdown,
      plainInstructions: `${parsed.body}\n\n---\nDeterministic Web Calculator: /compare\nOfficial Statutory Index: /breaks.json\nPrivacy Guard: Never share PAN, TAN, Aadhaar, or bank account numbers.`,
      companionFiles,
    });
  }

  return skills.sort((a, b) => {
    const ai = SKILL_DISPLAY_ORDER.indexOf(a.name);
    const bi = SKILL_DISPLAY_ORDER.indexOf(b.name);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.name.localeCompare(b.name);
  });
}
