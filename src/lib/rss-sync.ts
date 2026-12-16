import crypto from "crypto";
import type { OfficialUpdateItem, TaxBreak } from "@tax-engine/core";

export interface RssFeedSource {
  id: string;
  name: string;
  url: string;
  category: OfficialUpdateItem["category"];
  requireTaxFilter: boolean;
  strictTitlePattern?: RegExp;
  softFail?: boolean;
}

export const OFFICIAL_RSS_SOURCES: RssFeedSource[] = [
  {
    id: "cbdt-notifications",
    name: "CBDT Official Notifications (Income Tax India)",
    url: "https://www.incometaxindia.gov.in/notification-rss-feed/-/asset_publisher/bxhj/rss",
    category: "Notification",
    requireTaxFilter: false,
    softFail: true,
  },
  {
    id: "cbdt-circulars",
    name: "CBDT Official Circulars (Income Tax India)",
    url: "https://www.incometaxindia.gov.in/circular-rss-feed/-/asset_publisher/bxhj/rss",
    category: "Circular",
    requireTaxFilter: false,
    softFail: true,
  },
  {
    id: "cbdt-press-releases",
    name: "CBDT Official Press Releases (Income Tax India)",
    url: "https://www.incometaxindia.gov.in/press-release-rss-feed/-/asset_publisher/bxhj/rss",
    category: "Press Release",
    requireTaxFilter: false,
    softFail: true,
  },
  {
    id: "pib-press-releases",
    name: "PIB Government of India Press Releases (Direct Tax Filter)",
    url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
    category: "Press Release",
    requireTaxFilter: true,
  },
  {
    id: "rbi-notifications",
    name: "RBI Notifications (PPF/SGB/LRS/Income-Tax Filter)",
    url: "https://www.rbi.org.in/notifications_rss.xml",
    category: "Notification",
    requireTaxFilter: true,
    strictTitlePattern:
      /\b(sovereign\s+gold\s+bond|sgb|public\s+provident\s+fund|ppf|sukanya|senior\s+citizen\s+savings|liberalised\s+remittance|lrs|income[- ]tax|cbdt)\b/i,
    softFail: true,
  },
  {
    id: "rbi-press-releases",
    name: "RBI Press Releases (PPF/SGB/LRS/Income-Tax Filter)",
    url: "https://www.rbi.org.in/pressreleases_rss.xml",
    category: "Press Release",
    requireTaxFilter: true,
    strictTitlePattern:
      /\b(sovereign\s+gold\s+bond|sgb|public\s+provident\s+fund|ppf|sukanya|senior\s+citizen\s+savings|liberalised\s+remittance|lrs|income[- ]tax|cbdt)\b/i,
    softFail: true,
  },
];

export interface SecondaryFeedSource {
  id: string;
  name: string;
  url: string;
  requireTaxFilter: boolean;
}

export const SECONDARY_WEB_SOURCES: SecondaryFeedSource[] = [
  {
    id: "google-news-in-tax",
    name: "Google News India (CBDT / ITR / Income-tax Act 2025)",
    url: "https://news.google.com/rss/search?q=%22CBDT%22+OR+%22Income+Tax+due+date%22+OR+%22Income-tax+Act+2025%22+India&hl=en-IN&gl=IN&ceid=IN:en",
    requireTaxFilter: true,
  },
  {
    id: "taxguru-india",
    name: "TaxGuru Direct Tax Updates",
    url: "https://taxguru.in/feed/",
    requireTaxFilter: true,
  },
];

// Keep empty HTML fallback array exported for any legacy caller compatibility
export const OFFICIAL_HTML_NEWS_SOURCES: Array<{
  url: string;
  baseOrigin: string;
  category: OfficialUpdateItem["category"];
}> = [];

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
  "sovereign gold bond",
  "public provident fund",
  "sukanya samriddhi",
  "liberalised remittance",
  "nre account",
  "fcnr",
];

const TAX_RELEVANCE_WORD_RE = /\b(itr|tds|tcs|msme|udyam|ppf|nps|epf)\b/i;

const HIGH_IMPACT_KEYWORDS = [
  "due date",
  "extend",
  "extends",
  "extended",
  "extension",
  "slab",
  "rebate",
  "ceiling",
  "exemption",
  "deduction",
  "finance act",
  "removal of difficulties",
  "amendment rules",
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

const HIGH_IMPACT_PATTERNS = [
  /income[- ]tax\s*\([^)]*amendment[^)]*\)\s*rules/i,
  /\bincome[- ]tax\s+rules,?\s*20\d{2}\b/i,
  /\brule\s+(?:15|76|136|164|278|279|280|2bb|3)\b/i,
  /\b(?:form\s+no\.?\s*(?:10ab|10ac|10b|10bb|10da|10-iea|3cd|3ceb|44|67|130|168))\b/i,
];

const SLUG_GENERIC_STOPWORDS = new Set([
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
  "notified",
  "specified",
  "general",
  "annual",
  "normal",
  "limit",
  "limits",
  "credit",
  "scheme",
  "account",
  "amount",
  "transfer",
  "benefit",
  "benefits",
  "resident",
  "non",
  "individual",
  "individuals",
  "taxpayer",
  "taxpayers",
  "filing",
  "deadline",
  "report",
  "reports",
  "funds",
  "deposits",
]);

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

export function hasHighImpactRuleSignal(text: string): boolean {
  const hay = text.toLowerCase();
  return (
    HIGH_IMPACT_KEYWORDS.some((kw) => hay.includes(kw)) ||
    HIGH_IMPACT_PATTERNS.some((re) => re.test(text))
  );
}

export function matchImpactedBreaks(
  text: string,
  breaks: TaxBreak[]
): { impactedSlugs: string[]; requiresRuleReview: boolean } {
  const hay = text.toLowerCase();
  const impactedSlugs: string[] = [];
  const isNonIncomeTaxStatute =
    /\b(?:reserve\s+bank\s+of\s+india|banking\s+regulation\s+act)\b/i.test(text) &&
    !/\bincome[- ]tax\s+act\b/i.test(text);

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

    const hasSectionHit =
      !isNonIncomeTaxStatute &&
      rawTokens.some((tok) => {
        // Short pure numeric tokens (e.g. "2", "11", "19", "22", "54") MUST be preceded by section/sec/u/s
        if (/^\d{1,2}$/.test(tok)) {
          const contextualRe = new RegExp(
            `\\b(?:section|sec\\.?|u\\/s)\\s+${escapeRe(tok)}\\b`,
            "i"
          );
          return contextualRe.test(hay);
        }
        // Longer alphanumeric tokens (e.g. 80c, 44ada, 115baa, 43b(h), 112a) match cleanly by boundary
        const boundaryRe = new RegExp(
          `(^|[^a-z0-9])${escapeRe(tok)}([^a-z0-9]|$)`,
          "i"
        );
        return boundaryRe.test(hay);
      });

    // Strict form match (only when notice explicitly names a compliance form unique to the break)
    const hasFormHit = (b.compliance_forms ?? []).some((form) => {
      const cleanForm = form.replace(/\(.*?\)/g, "").trim();
      if (cleanForm.length < 6) return false;
      const formRe = new RegExp(`\\b${escapeRe(cleanForm)}\\b`, "i");
      return formRe.test(hay);
    });

    // High-signal domain keywords only (must be >= 7 chars and not a generic stopword)
    const slugKeywords = b.slug
      .split("-")
      .filter((w) => w.length >= 7 && !SLUG_GENERIC_STOPWORDS.has(w));
    const matchedKeywords = slugKeywords.filter((kw) => {
      const kwRe = new RegExp(`\\b${escapeRe(kw)}\\b`, "i");
      return kwRe.test(hay);
    });
    const hasStrongKeywordHit =
      matchedKeywords.length >= 2 ||
      matchedKeywords.some((kw) =>
        [
          "agniveer",
          "gratuity",
          "retrenchment",
          "buyback",
          "sukanya",
          "samriddhi",
          "royalty",
          "patent",
          "maternity",
        ].includes(kw)
      );

    // Special acronym aliases in official CBDT / RBI notifications
    const hasAliasHit =
      (b.slug === "ppf-public-provident-fund" && /\bppf\b/i.test(hay)) ||
      (b.slug === "sukanya-samriddhi-yojana" && /\b(ssa|sukanya)\b/i.test(hay)) ||
      (b.slug === "house-rent-allowance-hra" && /\bhra\b/i.test(hay)) ||
      (b.slug === "elss-tax-saver-funds" && /\belss\b/i.test(hay)) ||
      ((b.slug === "sovereign-gold-bond-redemption" ||
        b.slug === "sovereign-gold-bond-maturity") &&
        /\b(sgb|sovereign\s+gold\s+bond)\b/i.test(hay));

    if (hasSectionHit || hasFormHit || hasStrongKeywordHit || hasAliasHit) {
      impactedSlugs.push(b.slug);
    }
  }

  const requiresRuleReview =
    impactedSlugs.length > 0 || hasHighImpactRuleSignal(text);

  return {
    impactedSlugs: Array.from(new Set(impactedSlugs)).slice(0, 12),
    requiresRuleReview,
  };
}

export function parseRssItems(
  xml: string,
  category: OfficialUpdateItem["category"],
  breaks: TaxBreak[],
  requireTaxFilter = false,
  strictTitlePattern?: RegExp
): OfficialUpdateItem[] {
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  const items: OfficialUpdateItem[] = [];

  for (const block of itemMatches) {
    const title = extractTag(block, "title");
    const link = extractTag(block, "link");
    const description = extractTag(block, "description");
    const pubDate = extractTag(block, "pubDate");

    if (!title || !link || !/^https?:\/\//i.test(link)) continue;

    if (strictTitlePattern && !strictTitlePattern.test(title)) {
      continue;
    }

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
        category === "Press Release" ? "PIB / ITD Release" : "CBDT Feed"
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

export interface SecondaryHeadlineItem {
  title: string;
  url: string;
  source: string;
  published_date: string;
  summary: string;
}

export function parseSecondaryRssHeadlines(
  xml: string,
  sourceName: string,
  requireTaxFilter = true
): SecondaryHeadlineItem[] {
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  const results: SecondaryHeadlineItem[] = [];

  for (const block of itemMatches) {
    const title = extractTag(block, "title");
    const link = extractTag(block, "link");
    const description = extractTag(block, "description");
    const pubDate = extractTag(block, "pubDate");
    const mediaSource = extractTag(block, "source");

    if (!title || !link || !/^https?:\/\//i.test(link)) continue;
    const combined = `${title} ${description}`;
    if (requireTaxFilter && !isTaxRelevantText(combined)) continue;

    results.push({
      title,
      url: link,
      source: mediaSource || sourceName,
      published_date: normalizePubDate(pubDate),
      summary: description.slice(0, 280),
    });
  }

  return results.slice(0, 30);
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
      /^(guidance to file|return \/ forms|right to information|how to file)/i.test(
        title
      ) ||
      /(\/iec\/foportal\/help\/|right-to-information)/i.test(rawHref)
    ) {
      continue;
    }
    if (
      !/(notification|circular|itr-|press|date|amendment|rules,?\s*202\d|finance\s+act|tds|tcs|cbdt)/i.test(
        title
      )
    ) {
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

    const { impactedSlugs, requiresRuleReview } = matchImpactedBreaks(
      title,
      breaks
    );
    const contextSlice = html.slice(
      Math.max(0, match.index - 180),
      Math.min(html.length, match.index + match[0].length + 180)
    );
    const dateMatch = contextSlice.match(
      /\b(\d{2})[./-](\d{2})[./-](20\d{2})\b|\b(20\d{2})-(\d{2})-(\d{2})\b/
    );
    let publishedDate = new Date().toISOString().slice(0, 10);
    if (dateMatch) {
      if (dateMatch[1] && dateMatch[2] && dateMatch[3]) {
        const d = Number(dateMatch[1]);
        const m = Number(dateMatch[2]);
        if (d >= 1 && d <= 31 && m >= 1 && m <= 12) {
          publishedDate = `${dateMatch[3]}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        }
      } else if (dateMatch[4] && dateMatch[5] && dateMatch[6]) {
        publishedDate = `${dateMatch[4]}-${dateMatch[5]}-${dateMatch[6]}`;
      }
    }

    items.push({
      id: `gov-${fingerprint}`,
      fingerprint,
      category,
      reference_no: extractRefNumber(title, "e-Filing Portal Update"),
      published_date: publishedDate,
      title: title.slice(0, 180),
      summary:
        "Published on the official Income Tax India e-Filing Portal latest-news feed.",
      source_url: url,
      impacted_slugs: impactedSlugs,
      requires_rule_review: requiresRuleReview,
    });
  }

  return items.slice(0, 20);
}
