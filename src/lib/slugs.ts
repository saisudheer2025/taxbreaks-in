import type { DeadlineCode, TaxBreak } from "@tax-engine/core";
import { formatIndiaDate } from "./format";
import type { LiveCalendarDeadline } from "./live-types";

export function slugifyLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const DEADLINE_DEFINITIONS: Array<{
  slug: string;
  code: DeadlineCode;
  title: string;
  dateLabel: string;
  description: string;
}> = [
  {
    slug: "march-31",
    code: "mar_31",
    title: "March 31 — Financial Year Investment & Transaction Cutoff",
    dateLabel: "31 March 2027",
    description:
      "Last date to complete PPF, ELSS, NPS, health insurance (80D), 80G donations, and LTCG ₹1.25L tax-gain harvesting for Tax Year 2026–27.",
  },
  {
    slug: "june-15",
    code: "jun_15",
    title: "June 15 / Quarterly — Advance Tax Instalments",
    dateLabel: "15 June 2026 onwards",
    description:
      "Quarterly advance-tax instalment rules (15% Jun 15, 45% Sep 15, 75% Dec 15, 100% Mar 15) and the 100% single-shot March 15 schedule for presumptive filers.",
  },
  {
    slug: "july-31",
    code: "jul_31",
    title: "July 31 — Salaried & Non-Business ITR Deadline",
    dateLabel: "31 July 2027",
    description:
      "Statutory due date for salaried individuals, pensioners, and non-business investors—required to carry forward capital losses u/s 111.",
  },
  {
    slug: "august-31",
    code: "aug_31",
    title: "August 31 — Non-Audit Business & Professional ITR Deadline",
    dateLabel: "31 August 2027",
    description:
      "Statutory filing due date u/s 263(1) (as amended by Finance Act, 2026) for non-audit businesses, 44AD/44ADA presumptive filers, and non-audit ITR-3 / ITR-5 returns—also deadline for Rule 136 Old Regime election (legacy AY 2026–27: Form 10-IEA).",
  },
  {
    slug: "october-31",
    code: "oct_31",
    title: "October 31 — Tax Audit & Startup ITR Deadline",
    dateLabel: "31 October 2027",
    description:
      "Due date for businesses, startups (80-IAC), and professionals subject to tax audit (with audit reports due September 30).",
  },
  {
    slug: "anytime",
    code: "anytime",
    title: "Event-Based & Ongoing Reliefs (No Fixed Year-End Cutoff)",
    dateLabel: "Year-round / Trigger-based",
    description:
      "Statutory exemptions and rates triggered upon employment separation, property sale (54EC 6-month window), or automatic payroll treatment.",
  },
];

export function resolveLiveDeadlineDateLabel(
  code: DeadlineCode,
  fallbackLabel: string,
  liveDeadlines: LiveCalendarDeadline[]
): { dateLabel: string; extendedNote?: string } {
  const idMap: Partial<Record<DeadlineCode, string>> = {
    mar_31: "fy-close-mar31",
    jun_15: "adv-tax-q1",
    jul_31: "itr-fy2627-salaried",
    aug_31: "itr-fy2627-non-audit-biz",
    oct_31: "itr-fy2627-audit",
  };
  const targetId = idMap[code];
  if (!targetId) return { dateLabel: fallbackLabel };
  const match = liveDeadlines.find((d) => d.id === targetId);
  if (!match) return { dateLabel: fallbackLabel };
  const label =
    code === "jun_15" ? `${formatIndiaDate(match.date)} onwards` : formatIndiaDate(match.date);
  const extendedNote = match.previous_date
    ? `Extended from ${formatIndiaDate(match.previous_date)}${
        match.extended_by_ref ? ` via ${match.extended_by_ref}` : ""
      }`
    : undefined;
  return { dateLabel: label, extendedNote };
}

export function getAllTopicEntries(breaks: TaxBreak[]): Array<{
  name: string;
  slug: string;
  count: number;
}> {
  const map = new Map<string, number>();
  for (const b of breaks) {
    for (const t of b.topics) {
      map.set(t, (map.get(t) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, slug: slugifyLabel(name), count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getAllEntityEntries(breaks: TaxBreak[]): Array<{
  name: string;
  slug: string;
  count: number;
}> {
  const map = new Map<string, number>();
  for (const b of breaks) {
    for (const e of b.entity_types) {
      map.set(e, (map.get(e) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, slug: slugifyLabel(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getAllPersonaEntries(breaks: TaxBreak[]): Array<{
  name: string;
  slug: string;
  count: number;
}> {
  const map = new Map<string, number>();
  for (const b of breaks) {
    for (const p of b.personas) {
      map.set(p, (map.get(p) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, slug: slugifyLabel(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
