import fs from "node:fs";
import path from "node:path";

const filePath = path.join(process.cwd(), "public", "breaks.json");
const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
const breaks = Array.isArray(raw) ? raw : raw.breaks;

const errors = [];
const warnings = [];
const slugs = new Set();
const titles = new Map();

for (const b of breaks) {
  if (!b.slug || slugs.has(b.slug)) {
    errors.push(`Duplicate or missing slug: ${b.slug}`);
  }
  slugs.add(b.slug);

  const normTitle = (b.title || "").trim().toLowerCase();
  if (!normTitle) {
    errors.push(`Missing title for slug: ${b.slug}`);
  } else if (titles.has(normTitle)) {
    warnings.push(`Duplicate title: "${b.title}" (${titles.get(normTitle)} & ${b.slug})`);
  } else {
    titles.set(normTitle, b.slug);
  }

  if (!b.summary || b.summary.trim().length < 10) {
    errors.push(`Missing or too-short summary for slug: ${b.slug}`);
  }
  if (!b.official_source_url || !/^https?:\/\//i.test(b.official_source_url)) {
    errors.push(`Invalid official_source_url for slug: ${b.slug}`);
  }
  if (!b.act_1961_section) {
    warnings.push(`Missing act_1961_section (new in 2025 Act or review): ${b.slug}`);
  }
}

const coreCount = breaks.filter((b) => b.featured_rank != null).length;
console.log(
  `Catalog check: ${breaks.length} total breaks, ${coreCount} core, ${errors.length} errors, ${warnings.length} warnings.`
);
if (errors.length > 0) {
  for (const e of errors) console.error("ERROR:", e);
  process.exit(1);
}
if (warnings.length > 0) {
  console.log(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.log("  -", w);
}
