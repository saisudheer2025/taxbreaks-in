import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import type {
  CalendarDeadline,
  CapGroup,
  OfficialUpdateItem,
  TaxBreak,
  TaxMyth,
} from "@tax-engine/core";
import {
  CalendarDeadlineYamlSchema,
  CapGroupYamlSchema,
  OfficialUpdateYamlSchema,
  TaxBreakYamlSchema,
  TaxMythYamlSchema,
} from "./schemas";

const CONTENT_DIR = path.join(process.cwd(), "content");
const USE_PROD_CACHE = process.env.NODE_ENV === "production";

interface ContentCache {
  breaks?: TaxBreak[];
  breaksBySlug?: Map<string, TaxBreak>;
  capGroups?: CapGroup[];
  taxMyths?: TaxMyth[];
  deadlines?: CalendarDeadline[];
  officialUpdates?: OfficialUpdateItem[];
}

const globalCacheHost = globalThis as unknown as {
  __taxCodeContentCache?: ContentCache;
};
const prodCache: ContentCache = USE_PROD_CACHE
  ? (globalCacheHost.__taxCodeContentCache ??= {})
  : {};

function readYamlFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, "utf-8");
  return yaml.load(raw);
}

export function loadAllBreaks(): TaxBreak[] {
  if (USE_PROD_CACHE && prodCache.breaks) {
    return prodCache.breaks;
  }

  const breaksDir = path.join(CONTENT_DIR, "breaks");
  const files = fs
    .readdirSync(breaksDir)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .sort();

  const seenSlugs = new Set<string>();
  const allBreaks: TaxBreak[] = [];

  for (const file of files) {
    const parsed = readYamlFile(path.join(breaksDir, file));
    const arr = Array.isArray(parsed) ? parsed : [];
    for (const item of arr) {
      const validated = TaxBreakYamlSchema.parse(item);
      if (seenSlugs.has(validated.slug)) {
        throw new Error(`Duplicate break slug detected: ${validated.slug}`);
      }
      seenSlugs.add(validated.slug);
      allBreaks.push(validated);
    }
  }

  const sorted = allBreaks.sort((a, b) => {
    const rankA = a.featured_rank ?? 9999;
    const rankB = b.featured_rank ?? 9999;
    if (rankA !== rankB) return rankA - rankB;
    const savA = a.max_tax_savings_top_slab_inr ?? 0;
    const savB = b.max_tax_savings_top_slab_inr ?? 0;
    if (savB !== savA) return savB - savA;
    return a.title.localeCompare(b.title);
  });

  if (USE_PROD_CACHE) {
    prodCache.breaks = sorted;
    prodCache.breaksBySlug = new Map(sorted.map((b) => [b.slug, b]));
  }
  return sorted;
}

export function loadCapGroups(): CapGroup[] {
  if (USE_PROD_CACHE && prodCache.capGroups) {
    return prodCache.capGroups;
  }
  const raw = readYamlFile(path.join(CONTENT_DIR, "cap-groups.yaml"));
  if (!Array.isArray(raw)) return [];
  const parsed = raw.map((item) => CapGroupYamlSchema.parse(item));
  if (USE_PROD_CACHE) prodCache.capGroups = parsed;
  return parsed;
}

export function loadTaxMyths(): TaxMyth[] {
  if (USE_PROD_CACHE && prodCache.taxMyths) {
    return prodCache.taxMyths;
  }
  const raw = readYamlFile(
    path.join(CONTENT_DIR, "myths", "india-tax-myths.yaml")
  );
  if (!Array.isArray(raw)) return [];
  const parsed = raw.map((item) => TaxMythYamlSchema.parse(item));
  if (USE_PROD_CACHE) prodCache.taxMyths = parsed;
  return parsed;
}

export function loadCalendarDeadlines(): CalendarDeadline[] {
  if (USE_PROD_CACHE && prodCache.deadlines) {
    return prodCache.deadlines;
  }
  const raw = readYamlFile(path.join(CONTENT_DIR, "calendar-2026-27.yaml"));
  if (!Array.isArray(raw)) return [];
  const parsed = raw
    .map((item) => CalendarDeadlineYamlSchema.parse(item))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (USE_PROD_CACHE) prodCache.deadlines = parsed;
  return parsed;
}

export function loadOfficialUpdates(): OfficialUpdateItem[] {
  if (USE_PROD_CACHE && prodCache.officialUpdates) {
    return prodCache.officialUpdates;
  }
  const filePath = path.join(CONTENT_DIR, "updates", "official-feed.json");
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  if (!Array.isArray(raw)) return [];
  const parsed = raw
    .map((item) => OfficialUpdateYamlSchema.parse(item))
    .sort((a, b) => b.published_date.localeCompare(a.published_date));
  if (USE_PROD_CACHE) prodCache.officialUpdates = parsed;
  return parsed;
}

export function getBreakBySlug(slug: string): TaxBreak | undefined {
  if (USE_PROD_CACHE) {
    if (!prodCache.breaksBySlug) {
      loadAllBreaks();
    }
    return prodCache.breaksBySlug?.get(slug);
  }
  return loadAllBreaks().find((b) => b.slug === slug);
}

export function formatBreakAsMarkdown(
  item: TaxBreak,
  capGroup?: CapGroup
): string {
  const sourcesList =
    item.sources && item.sources.length > 0
      ? item.sources.map((s) => `- [${s.authority} · ${s.doc_type}] ${s.title}: ${s.url}`)
      : [`- Official Source: ${item.official_source_url}`];

  const lines: string[] = [
    `# ${item.title}`,
    "",
    item.summary,
    ...(item.plain_english && item.plain_english !== item.summary
      ? ["", `**In plain language:** ${item.plain_english}`]
      : []),
    "",
    `- **Slug:** \`${item.slug}\``,
    `- **Tax Year:** 2026–27 (India)`,
    `- **Last Verified:** ${item.last_verified ?? "2026-12-12"}`,
    `- **Regime:** ${item.regime.toUpperCase()}`,
    `- **Eligible Entities:** ${item.entity_types.join(", ")}`,
    `- **Kind:** ${item.kind}`,
    `- **Done by:** ${item.done_by}`,
    `- **Amount / Treatment:** ${item.amount_label}`,
    `- **Income-tax Act, 2025:** ${item.act_2025_section}`,
    ...(item.act_1961_section
      ? [`- **Earlier 1961 Act Reference:** ${item.act_1961_section}`]
      : []),
    ...(item.itr_forms?.length
      ? [`- **ITR Forms:** ${item.itr_forms.join(", ")}`]
      : []),
    ...(item.compliance_forms?.length
      ? [`- **Compliance Forms:** ${item.compliance_forms.join(", ")}`]
      : []),
    ...(capGroup
      ? [
          `- **Shared Cap Basket:** ${capGroup.label} (₹${capGroup.shared_limit_inr.toLocaleString("en-IN")})`,
        ]
      : []),
    "",
    "## Official Primary Sources",
    ...sourcesList,
    "",
    "## Who Qualifies",
    ...item.who_qualifies.map((q) => `- ${q}`),
    "",
    "## How to Claim",
    ...item.how_to_claim.map((step, i) => `${i + 1}. ${step}`),
    ...(item.when_to_act ? ["", "## When to Act", item.when_to_act] : []),
  ];

  if (item.watch_out_for.length > 0) {
    lines.push("", "## Watch Out For", ...item.watch_out_for.map((w) => `- ${w}`));
  }

  if (item.worked_example) {
    lines.push("", "## Worked Numerical Example", item.worked_example);
  }

  lines.push(
    "",
    "---",
    "_Informational guide for Indian Tax Year 2026–27. Verify claims against official CBDT/Gazette texts before filing._"
  );

  return lines.join("\n");
}
