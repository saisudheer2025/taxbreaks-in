import type { CalendarDeadline } from "@tax-engine/core";

export interface DeadlineExtensionProposal {
  detectedDateIso: string;
  targetHint: string;
  matchedPhrase: string;
}

export interface UnparsedExtensionAlert {
  targetHint: string;
  matchedPhrase: string;
}

const MONTHS: Record<string, string> = {
  january: "01",
  jan: "01",
  february: "02",
  feb: "02",
  march: "03",
  mar: "03",
  april: "04",
  apr: "04",
  may: "05",
  june: "06",
  jun: "06",
  july: "07",
  jul: "07",
  august: "08",
  aug: "08",
  september: "09",
  sep: "09",
  sept: "09",
  october: "10",
  oct: "10",
  november: "11",
  nov: "11",
  december: "12",
  dec: "12",
};

const EXTENSION_TRIGGER_RE =
  /\b(extend(?:s|ed|ing)?|extension|defer(?:s|red|ment)?|postpone(?:s|d)?)\b/i;
const DEADLINE_SUBJECT_RE =
  /\b(due\s+date|last\s+date|timeline|itr|return|audit|advance\s+tax|tds|tcs|form\s+\d+[a-z]*|belated|revised)\b/i;

function extractAllDatesIso(text: string): string[] {
  const found: Array<{ index: number; iso: string }> = [];

  // Match "31st August, 2027" / "15 September 2027"
  const namedRe =
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec),?\s+(20\d{2})\b/gi;
  for (const m of text.matchAll(namedRe)) {
    const day = m[1].padStart(2, "0");
    const month = MONTHS[m[2].toLowerCase()];
    const year = m[3];
    if (month) {
      found.push({ index: m.index ?? 0, iso: `${year}-${month}-${day}` });
    }
  }

  // Match "31.08.2027" or "31/08/2027" or "31-08-2027"
  const numericRe = /\b(\d{2})[./-](\d{2})[./-](20\d{2})\b/g;
  for (const m of text.matchAll(numericRe)) {
    const day = Number(m[1]);
    const month = Number(m[2]);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
      found.push({
        index: m.index ?? 0,
        iso: `${m[3]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      });
    }
  }

  return found.sort((a, b) => a.index - b.index).map((x) => x.iso);
}

function parseIndianDateFromText(text: string): string | null {
  // Prefer explicit destination clause ("to 15th September, 2027" / "upto 31.10.2027" / "till ...")
  const targetClause = text.match(
    /\b(?:up\s*to|upto|till|until|extended\s+to|from\s+[^.;]+?\s+to)\s+([^.;]{6,45})/i
  );
  if (targetClause?.[1]) {
    const clauseDates = extractAllDatesIso(targetClause[1]);
    if (clauseDates.length > 0) {
      return clauseDates[clauseDates.length - 1];
    }
  }

  const allDates = extractAllDatesIso(text);
  if (allDates.length === 0) return null;
  // When multiple dates appear in an extension notice, the extended cutoff is the latest date
  return allDates.sort()[allDates.length - 1];
}

/**
 * Inspects an official CBDT/PIB notice for potential statutory deadline extensions
 * so human reviewers get an actionable calendar diff proposal.
 */
export function detectDeadlineExtension(
  title: string,
  summary = ""
): DeadlineExtensionProposal | null {
  const combined = `${title} ${summary}`.trim();
  if (!EXTENSION_TRIGGER_RE.test(combined) || !DEADLINE_SUBJECT_RE.test(combined)) {
    return null;
  }

  const detectedDateIso = parseIndianDateFromText(combined);
  if (!detectedDateIso) return null;

  let targetHint = "Statutory filing / compliance deadline";
  if (/\baudit|3cd|10b|10bb|10da\b/i.test(combined)) {
    targetHint = "Tax Audit / Audit Report deadline";
  } else if (/\badvance\s+tax\b/i.test(combined)) {
    targetHint = "Advance Tax instalment";
  } else if (/\bbelated|revised\b/i.test(combined)) {
    targetHint = "Belated / Revised ITR deadline";
  } else if (/\bitr|return\b/i.test(combined)) {
    targetHint = "ITR filing deadline";
  } else if (/\btds|tcs\b/i.test(combined)) {
    targetHint = "TDS / TCS compliance deadline";
  }

  return {
    detectedDateIso,
    targetHint,
    matchedPhrase: title.slice(0, 140),
  };
}

/**
 * Flags official notices that announce a filing/audit deadline extension
 * even when the new cutoff date only appears inside a linked PDF that failed
 * to download (e.g., CBDT Circular No. 7/2026 behind HTTP 403).
 */
export function detectUnparsedDeadlineExtension(
  title: string,
  summary = ""
): UnparsedExtensionAlert | null {
  const combined = `${title} ${summary}`.trim();
  if (!EXTENSION_TRIGGER_RE.test(combined) || !DEADLINE_SUBJECT_RE.test(combined)) {
    return null;
  }
  if (parseIndianDateFromText(combined)) {
    return null;
  }

  let targetHint = "Statutory filing / compliance deadline";
  if (/\baudit|3cd|10b|10bb|10da\b/i.test(combined)) {
    targetHint = "Tax Audit / Audit Report deadline";
  } else if (/\badvance\s+tax\b/i.test(combined)) {
    targetHint = "Advance Tax instalment";
  } else if (/\bbelated|revised\b/i.test(combined)) {
    targetHint = "Belated / Revised ITR deadline";
  } else if (/\bitr|return\b/i.test(combined)) {
    targetHint = "ITR filing deadline";
  } else if (/\btds|tcs\b/i.test(combined)) {
    targetHint = "TDS / TCS compliance deadline";
  }

  return {
    targetHint,
    matchedPhrase: title.slice(0, 140),
  };
}

/**
 * Generates baseline statutory deadlines for the upcoming Financial Year
 * once todayIso reaches March 1 of the closing Financial Year.
 */
export function ensureNextFyCalendarDeadlines(
  existing: CalendarDeadline[],
  todayIso: string
): { deadlines: CalendarDeadline[]; addedIds: string[] } {
  const [yearStr, monthStr] = todayIso.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) {
    return { deadlines: existing, addedIds: [] };
  }

  // Ensure the active/upcoming FY starting in `year` exists once we reach March of `year`
  // (closing month of FY year-1..year) or anytime from April onwards in `year`.
  if (month < 3) {
    return { deadlines: existing, addedIds: [] };
  }
  const fyStart = year;
  const fyEnd = year + 1;
  // Skip if all 4 advance tax dates for fyStart..fyEnd already exist (e.g. FY 2026-27 in Dec 2026)
  const hasQuarterDatesForFy =
    existing.some((d) => d.date === `${fyStart}-06-15`) &&
    existing.some((d) => d.date === `${fyEnd}-03-31`);
  if (hasQuarterDatesForFy) {
    return { deadlines: existing, addedIds: [] };
  }
  const fyShort = `${String(fyStart).slice(-2)}${String(fyEnd).slice(-2)}`;
  const prevFyLabel = `FY ${fyStart - 1}-${String(fyStart).slice(-2)}`;
  const fyLabel = `FY ${fyStart}-${String(fyEnd).slice(-2)}`;

  const existingIds = new Set(existing.map((d) => d.id));
  const candidates: CalendarDeadline[] = [
    {
      id: `adv-tax-q1-fy${fyShort}`,
      date: `${fyStart}-06-15`,
      title: `First advance tax instalment (15%) — ${fyLabel}`,
      description: `Pay at least 15% of estimated ${fyLabel} net tax liability if net tax after TDS/TCS exceeds ₹10,000 (Sec 58 presumptive filers pay 100% by 15 Mar u/s 408(2)).`,
      personas: ["Self-employed", "Investor", "Landlord"],
    },
    {
      id: `itr-fy${fyShort}-prev-non-audit`,
      date: `${fyStart}-07-31`,
      title: `Salaried & non-business ITR deadline (${prevFyLabel})`,
      description: `Statutory ITR-1 / ITR-2 due date u/s 263(1) for salaried individuals and non-business taxpayers for ${prevFyLabel}.`,
      personas: ["Salaried", "Investor", "Retired or 60+"],
    },
    {
      id: `itr-fy${fyShort}-prev-non-audit-biz`,
      date: `${fyStart}-08-31`,
      title: `Non-audit business & professional ITR deadline (${prevFyLabel})`,
      description: `Statutory due date u/s 263(1) for non-audit businesses, 44AD/44ADA presumptive filers, and non-audit firms for ${prevFyLabel}.`,
      personas: ["Self-employed", "Startup founder"],
    },
    {
      id: `adv-tax-q2-fy${fyShort}`,
      date: `${fyStart}-09-15`,
      title: `Second advance tax instalment (45% cumulative) — ${fyLabel}`,
      description: `Reach 45% cumulative advance tax paid for ${fyLabel} to avoid Section 425 deferment interest.`,
      personas: ["Self-employed", "Investor", "Landlord"],
    },
    {
      id: `tax-audit-report-sep30-fy${fyShort}`,
      date: `${fyStart}-09-30`,
      title: `Tax Audit Report & CA Certificate deadline (${prevFyLabel})`,
      description: `Specified date u/s 63 to furnish tax audit reports (Forms 3CD, 10DA, 10B/10BB) electronically for ${prevFyLabel}.`,
      personas: ["Self-employed", "Startup founder"],
    },
    {
      id: `itr-fy${fyShort}-prev-audit`,
      date: `${fyStart}-10-31`,
      title: `Companies & tax audit ITR filing deadline (${prevFyLabel})`,
      description: `Statutory ITR-3 / ITR-5 / ITR-6 filing deadline for domestic companies and tax-audited businesses for ${prevFyLabel}.`,
      personas: ["Self-employed", "Startup founder"],
    },
    {
      id: `itr-fy${fyShort}-prev-tp`,
      date: `${fyStart}-11-30`,
      title: `Transfer pricing (Sec 172 / Form 3CEB) ITR deadline (${prevFyLabel})`,
      description: `Statutory return due date for taxpayers furnishing an accountant's report on international/specified domestic transactions u/s 172 for ${prevFyLabel}.`,
      personas: ["Startup founder"],
    },
    {
      id: `adv-tax-q3-fy${fyShort}`,
      date: `${fyStart}-12-15`,
      title: `Third advance tax instalment (75% cumulative) — ${fyLabel}`,
      description: `Reach 75% cumulative advance tax paid for ${fyLabel} u/s 408.`,
      personas: ["Self-employed", "Investor", "Landlord"],
    },
    {
      id: `itr-fy${fyShort}-prev-belated`,
      date: `${fyStart}-12-31`,
      title: `Belated & Revised ITR deadline (${prevFyLabel})`,
      description: `Final statutory cutoff to file a belated or revised ${prevFyLabel} return with applicable late fee and interest.`,
      personas: ["Salaried", "Self-employed", "Investor", "Startup founder"],
    },
    {
      id: `employer-proof-cutoff-fy${fyShort}`,
      date: `${fyEnd}-01-31`,
      title: `Typical employer investment & HRA proof window (${fyLabel})`,
      description: `Most payroll teams lock Old Regime investment proofs (80C, 80D, HRA rent receipts) in Jan-Feb; missed proofs can still be claimed in ITR.`,
      personas: ["Salaried", "Renter"],
    },
    {
      id: `adv-tax-q4-fy${fyShort}`,
      date: `${fyEnd}-03-15`,
      title: `Final advance tax instalment (100%) — ${fyLabel}`,
      description: `Pay 100% of ${fyLabel} advance tax (and 100% single-shot advance tax u/s 408(2) for Section 58 presumptive taxpayers).`,
      personas: ["Self-employed", "Investor", "Landlord"],
    },
    {
      id: `fy-close-mar31-fy${fyShort}`,
      date: `${fyEnd}-03-31`,
      title: `${fyLabel} investment & tax-gain harvesting cutoff`,
      description: `Final day to make PPF, ELSS, NPS, 80D health insurance, 80G donations, or LTCG ₹1.25L tax-gain harvesting transactions for Tax Year ${fyStart}-${String(fyEnd).slice(-2)}.`,
      personas: ["Salaried", "Self-employed", "Investor", "Homeowner", "Donor"],
    },
  ];

  // Avoid adding if a deadline with the same date and similar title already exists (e.g. FY 2026-27 initial entries)
  const existingDatesAndPrefixes = new Set(
    existing.map((d) => `${d.date}|${d.title.slice(0, 18).toLowerCase()}`)
  );

  const toAdd = candidates.filter(
    (c) =>
      !existingIds.has(c.id) &&
      !existingDatesAndPrefixes.has(`${c.date}|${c.title.slice(0, 18).toLowerCase()}`)
  );

  if (toAdd.length === 0) {
    return { deadlines: existing, addedIds: [] };
  }

  const merged = [...existing, ...toAdd].sort((a, b) => a.date.localeCompare(b.date));
  return { deadlines: merged, addedIds: toAdd.map((d) => d.id) };
}
