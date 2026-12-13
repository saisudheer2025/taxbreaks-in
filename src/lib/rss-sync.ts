import crypto from "crypto";
import type { OfficialUpdateItem, TaxBreak } from "@tax-engine/core";

export const OFFICIAL_RSS_SOURCES: Array<{
  url: string;
  category: OfficialUpdateItem["category"];
  requireTaxFilter: boolean;
}> = [
  {
    url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
    category: "Press Release",
    requireTaxFilter: true,
  },
];

export const OFFICIAL_HTML_NEWS_SOURCES: Array<{
  url: string;
  baseOrigin: string;
  category: OfficialUpdateItem["category"];
}> = [
  {
    url: "https://www.incometax.gov.in/iec/foportal/latest-news",
    baseOrigin: "https://www.incometax.gov.in",
    category: "Notification",
  },
];

const TAX_RELEVANCE_KEYWORDS = [
  "income tax",
  "income-tax",
  "cbdt",
  "direct tax",
  "finance act",
  "finance bill",
  "advance tax",
  "43b(h)",
  "80c",
  "80d",
  "87a",
  "44ad",
  "44ada",
  "115baa",
  "80jjaa",
  "capital gains",
];

const TAX_RELEVANCE_WORD_RE = /\b(itr|tds|tcs|msme|udyam)\b/i;

const HIGH_IMPACT_KEYWORDS = [
  "due date",
  "extend",
  "extension",
  "slab",
  "rebate",
  "ceiling",
  "exemption",
  "deduction",
  "income-tax rules",
  "income tax rules",
  "finance act",
  "80c",
  "80d",
  "87a",
  "44ad",
  "44ada",
  "112a",
  "111a",
  "115baa",
  "43b(h)",
  "80jjaa",
  "form 10",
  "ppf",
];

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(re);
  return match?.[1] ? decodeXmlEntities(match[1]) : "";
}

function normalizePubDate(pubDate: string): string {
  if (!pubDate) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(pubDate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

function extractRefNumber(title: string, fallback: string): string {
  const match = title.match(
    /(?:Notification|Circular|PRID)\s*(?:No\.?|ID)?\s*[=:]?\s*([A-Za-z0-9./-]+)/i
  );
  return match?.[1] ? match[0].trim() : fallback;
}

export function isTaxRelevantText(text: string): boolean {
  const hay = text.toLowerCase();
  return (
    TAX_RELEVANCE_KEYWORDS.some((kw) => hay.includes(kw)) ||
    TAX_RELEVANCE_WORD_RE.test(text)
  );
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function matchImpactedBreaks(
  text: string,
  breaks: TaxBreak[]
): { impactedSlugs: string[]; requiresRuleReview: boolean } {
  const hay = text.toLowerCase();
  const impactedSlugs: string[] = [];

  for (const b of breaks) {
    const rawTokens: string[] = [];
    for (const src of [b.act_1961_section ?? "", b.act_2025_section]) {
      const m = src.match(/Sections?\s+([0-9]+[A-Za-z0-9()-]*)/gi);
      if (m) {
        for (const hit of m) {
          rawTokens.push(hit.replace(/^Sections?\s+/i, "").toLowerCase());
        }
      }
    }

    const hasSectionHit = rawTokens.some((tok) => {
      // Short pure numeric tokens (e.g. "2", "11", "19", "22", "54") MUST be preceded by section/sec/u/s
      if (/^\d{1,2}$/.test(tok)) {
        const contextualRe = new RegExp(
          `\\b(?:section|sec\\.?|u\\/s)\\s+${escapeRe(tok)}\\b`,
          "i"
        );
        return contextualRe.test(hay);
      }
      // Longer alphanumeric tokens (e.g. 80c, 44ada, 115baa, 43b(h), 112a) match cleanly by boundary
      const boundaryRe = new RegExp(`(^|[^a-z0-9])${escapeRe(tok)}([^a-z0-9]|$)`, "i");
      return boundaryRe.test(hay);
    });

    const slugKeywords = b.slug
      .split("-")
      .filter(
        (w) =>
          w.length >= 6 &&
          ![
            "section",
            "income",
            "exemption",
            "deduction",
            "separate",
            "company",
            "business",
            "public",
            "interest",
            "capital",
            "special",
            "eligible",
            "approved",
            "return",
            "rules",
            "order",
            "threshold",
            "payment",
            "status",
            "authority",
            "relief",
          ].includes(w)
      );
    const hasKeywordHit = slugKeywords.some((kw) => {
      const kwRe = new RegExp(`\\b${escapeRe(kw)}\\b`, "i");
      return kwRe.test(hay);
    });

    // Special acronym aliases in official CBDT notifications
    const hasAliasHit =
      (b.slug === "ppf-public-provident-fund" && /\bppf\b/i.test(hay)) ||
      (b.slug === "sukanya-samriddhi-yojana" && /\b(ssa|sukanya)\b/i.test(hay)) ||
      (b.slug === "house-rent-allowance-hra" && /\bhra\b/i.test(hay)) ||
      (b.slug === "elss-tax-saver-funds" && /\belss\b/i.test(hay));

    if (hasSectionHit || hasKeywordHit || hasAliasHit) {
      impactedSlugs.push(b.slug);
    }
  }

  const requiresRuleReview =
    impactedSlugs.length > 0 ||
    HIGH_IMPACT_KEYWORDS.some((kw) => hay.includes(kw));

  return {
    impactedSlugs: Array.from(new Set(impactedSlugs)).slice(0, 12),
    requiresRuleReview,
  };
}

export function parseRssItems(
  xml: string,
  category: OfficialUpdateItem["category"],
  breaks: TaxBreak[],
  requireTaxFilter = false
): OfficialUpdateItem[] {
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  const items: OfficialUpdateItem[] = [];

  for (const block of itemMatches) {
    const title = extractTag(block, "title");
    const link = extractTag(block, "link");
    const description = extractTag(block, "description");
    const pubDate = extractTag(block, "pubDate");

    if (!title || !link || !/^https?:\/\//i.test(link)) continue;

    const combined = `${title} ${description}`;
    if (requireTaxFilter && !isTaxRelevantText(combined)) {
      continue;
    }

    const fingerprint = crypto
      .createHash("sha256")
      .update(`${category}|${title}|${link}`)
      .digest("hex")
      .slice(0, 16);

    const { impactedSlugs, requiresRuleReview } = matchImpactedBreaks(
      combined,
      breaks
    );

    items.push({
      id: `gov-${fingerprint}`,
      fingerprint,
      category,
      reference_no: extractRefNumber(
        `${title} ${link}`,
        category === "Press Release" ? "PIB Release" : "CBDT Feed"
      ),
      published_date: normalizePubDate(pubDate),
      title,
      summary:
        description.length > 15
          ? description.slice(0, 320)
          : `Official ${category.toLowerCase()} published on primary Government of India source.`,
      source_url: link,
      impacted_slugs: impactedSlugs,
      requires_rule_review: requiresRuleReview,
    });
  }

  return items;
}

export function parseITDLatestNewsHtml(
  html: string,
  baseOrigin: string,
  category: OfficialUpdateItem["category"],
  breaks: TaxBreak[]
): OfficialUpdateItem[] {
  const linkRe = /<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  const items: OfficialUpdateItem[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = linkRe.exec(html)) !== null) {
    const rawHref = match[1]?.trim() || "";
    const title = decodeXmlEntities(match[2] || "");
    if (!title || title.length < 22) continue;
    if (
      /^(guidance to file|return \/ forms|right to information|how to file)/i.test(title) ||
      /(\/iec\/foportal\/help\/|right-to-information)/i.test(rawHref)
    ) {
      continue;
    }
    if (!/(notification|circular|itr-|press|date|amendment|rules,?\s*202\d|finance\s+act|tds|tcs|cbdt)/i.test(title)) {
      continue;
    }
    const url = rawHref.startsWith("http")
      ? rawHref
      : rawHref.startsWith("/")
        ? `${baseOrigin}${rawHref}`
        : "";
    if (!url || seen.has(url)) continue;
    seen.add(url);

    const fingerprint = crypto
      .createHash("sha256")
      .update(`${category}|${title}|${url}`)
      .digest("hex")
      .slice(0, 16);

    const { impactedSlugs, requiresRuleReview } = matchImpactedBreaks(title, breaks);
    items.push({
      id: `gov-${fingerprint}`,
      fingerprint,
      category,
      reference_no: extractRefNumber(title, "e-Filing Portal Update"),
      published_date: new Date().toISOString().slice(0, 10),
      title: title.slice(0, 180),
      summary: "Published on the official Income Tax India e-Filing Portal latest-news feed.",
      source_url: url,
      impacted_slugs: impactedSlugs,
      requires_rule_review: requiresRuleReview,
    });
  }

  return items.slice(0, 20);
}
