/**
 * Deterministic MSME Section 37(2)(g) (Income-tax Act, 2025) / legacy
 * Section 43B(h) (1961 Act) & MSMED Act Section 16 monthly-compounded
 * interest calculator for Tax Year 2026-27.
 *
 * All calculations run purely on deterministic date-split rules with zero
 * network or AI calls. Output is an audit working-paper estimate — confirm
 * vendor Udyam status and agreements before final tax audit sign-off.
 */

export type MsmeCategory = "micro" | "small" | "medium" | "trader" | "unregistered";

export interface RbiBankRateEntry {
  from: string; // YYYY-MM-DD inclusive
  to: string | null; // YYYY-MM-DD inclusive, null = open-ended
  bankRatePct: number;
  note: string;
}

/**
 * Primary-source verified RBI Bank Rate timeline (rbi.org.in / dicgc.org.in).
 * MSMED Act Section 16 statutory rate = 3 x RBI Bank Rate.
 */
export const RBI_BANK_RATE_HISTORY: readonly RbiBankRateEntry[] = [
  { from: "2023-02-08", to: "2025-02-06", bankRatePct: 6.75, note: "Pre-2025 easing cycle" },
  { from: "2025-02-07", to: "2025-04-08", bankRatePct: 6.5, note: "Feb 2025 MPC (-25 bps)" },
  { from: "2025-04-09", to: "2025-06-05", bankRatePct: 6.25, note: "Apr 2025 MPC (-25 bps)" },
  { from: "2025-06-06", to: "2025-12-04", bankRatePct: 5.75, note: "Jun 2025 MPC (-50 bps)" },
  { from: "2025-12-05", to: "2026-12-03", bankRatePct: 5.5, note: "Dec 2025 MPC (-25 bps)" },
  { from: "2026-12-04", to: null, bankRatePct: 6.25, note: "Dec 4, 2026 MPC (+50 bps hike)" },
];

export const MSME_LIMITS_2025 = {
  notification: "S.O. 1364(E), effective 1 April 2025",
  micro: { investmentCr: 2.5, turnoverCr: 10 },
  small: { investmentCr: 25, turnoverCr: 100 },
  medium: { investmentCr: 125, turnoverCr: 500 },
} as const;

export interface MsmeInvoiceInput {
  id: string;
  vendorName: string;
  category: MsmeCategory;
  acceptanceDate: string; // YYYY-MM-DD
  hasWrittenAgreement: boolean;
  agreedCreditDays?: number;
  amountInr: number;
  paymentDate?: string; // YYYY-MM-DD or empty if unpaid
}

export interface MsmeAuditOptions {
  fyEndDate: string; // e.g. "2027-03-31"
  asOfDate: string; // interest calc cutoff if unpaid
  taxRatePct: number; // e.g. 25.17 domestic company, 31.2 firm/LLP
}

export interface InterestSlice {
  from: string;
  to: string;
  days: number;
  bankRatePct: number;
  annualRatePct: number;
  principalBaseInr: number;
  interestInr: number;
}

export interface Section16InterestResult {
  totalInterestInr: number;
  overdueDays: number;
  slices: InterestSlice[];
}

export type MsmeAuditStatus =
  | "DISALLOWED"
  | "DEDUCTIBLE_APRIL_SAFE"
  | "PAID_ON_TIME"
  | "PAID_LATE_DEDUCTIBLE"
  | "PENDING_WITHIN_WINDOW"
  | "EXCLUDED"
  | "INVALID_DATE";

export interface MsmeInvoiceAudit {
  input: MsmeInvoiceInput;
  covered: boolean;
  effectiveCreditDays: number;
  dueDate: string;
  status: MsmeAuditStatus;
  statusLabel: string;
  disallowedInr: number;
  extraTaxInr: number;
  overdueDays: number;
  section16InterestInr: number;
  interestSlices: InterestSlice[];
  note: string;
}

export interface MsmeBatchAudit {
  items: MsmeInvoiceAudit[];
  totals: {
    invoiceCount: number;
    coveredCount: number;
    excludedCount: number;
    disallowedCount: number;
    disallowedInr: number;
    extraTaxInr: number;
    totalSection16InterestInr: number;
    totalCoveredAmountInr: number;
    payBeforeMar31Inr: number;
  };
}

const MS_PER_DAY = 86_400_000;

function parseUtcDay(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const ms = Date.UTC(y, mo - 1, d);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== mo - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return ms;
}

function formatUtcDay(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function endOfMonthUtc(ms: number): number {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0);
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function getRateForDay(dayIso: string): number {
  for (let i = RBI_BANK_RATE_HISTORY.length - 1; i >= 0; i--) {
    const r = RBI_BANK_RATE_HISTORY[i];
    if (dayIso >= r.from && (r.to === null || dayIso <= r.to)) {
      return r.bankRatePct;
    }
  }
  return RBI_BANK_RATE_HISTORY[0].bankRatePct;
}

function getRateEndMs(dayIso: string): number | null {
  for (let i = RBI_BANK_RATE_HISTORY.length - 1; i >= 0; i--) {
    const r = RBI_BANK_RATE_HISTORY[i];
    if (dayIso >= r.from && (r.to === null || dayIso <= r.to)) {
      return r.to ? parseUtcDay(r.to) : null;
    }
  }
  return parseUtcDay(RBI_BANK_RATE_HISTORY[0].to ?? "2025-02-06");
}

/**
 * Computes MSMED Act Section 16 monthly-compounded interest at 3x RBI Bank Rate
 * starting from `dueDate + 1 day` through `endDate` (inclusive).
 */
export function computeSection16Interest(
  principalInr: number,
  dueDate: string,
  endDate: string
): Section16InterestResult {
  const dueMs = parseUtcDay(dueDate);
  const endMs = parseUtcDay(endDate);
  if (dueMs === null || endMs === null || principalInr <= 0 || endMs <= dueMs) {
    return { totalInterestInr: 0, overdueDays: 0, slices: [] };
  }

  let cursor = dueMs + MS_PER_DAY;
  let runningPrincipal = principalInr;
  let totalInterest = 0;
  let totalDays = 0;
  const slices: InterestSlice[] = [];

  while (cursor <= endMs) {
    const monthEnd = Math.min(endOfMonthUtc(cursor), endMs);
    let monthInterest = 0;
    let subCursor = cursor;

    while (subCursor <= monthEnd) {
      const subIso = formatUtcDay(subCursor);
      const bankRatePct = getRateForDay(subIso);
      const rateEnd = getRateEndMs(subIso);
      const sliceEnd = rateEnd !== null ? Math.min(rateEnd, monthEnd) : monthEnd;
      const days = Math.floor((sliceEnd - subCursor) / MS_PER_DAY) + 1;
      const annualRatePct = round2(bankRatePct * 3);
      const interestInr = round2(
        runningPrincipal * (annualRatePct / 100) * (days / 365)
      );

      slices.push({
        from: subIso,
        to: formatUtcDay(sliceEnd),
        days,
        bankRatePct,
        annualRatePct,
        principalBaseInr: round2(runningPrincipal),
        interestInr,
      });

      monthInterest += interestInr;
      totalInterest += interestInr;
      totalDays += days;
      subCursor = sliceEnd + MS_PER_DAY;
    }

    // Monthly rest compounding
    runningPrincipal = round2(runningPrincipal + monthInterest);
    cursor = monthEnd + MS_PER_DAY;
  }

  return {
    totalInterestInr: round2(totalInterest),
    overdueDays: totalDays,
    slices,
  };
}

export function auditMsmeInvoice(
  input: MsmeInvoiceInput,
  options: MsmeAuditOptions
): MsmeInvoiceAudit {
  const acceptMs = parseUtcDay(input.acceptanceDate);
  const fyEndMs = parseUtcDay(options.fyEndDate);
  const asOfMs = parseUtcDay(options.asOfDate);
  const payMs = input.paymentDate ? parseUtcDay(input.paymentDate) : null;

  const effectiveCreditDays = input.hasWrittenAgreement
    ? Math.max(1, Math.min(45, Math.round(input.agreedCreditDays ?? 45)))
    : 15;

  if (acceptMs === null || fyEndMs === null || asOfMs === null) {
    return {
      input,
      covered: false,
      effectiveCreditDays,
      dueDate: "",
      status: "INVALID_DATE",
      statusLabel: "Invalid date",
      disallowedInr: 0,
      extraTaxInr: 0,
      overdueDays: 0,
      section16InterestInr: 0,
      interestSlices: [],
      note: "Check acceptance date format (YYYY-MM-DD).",
    };
  }

  const dueMs = acceptMs + effectiveCreditDays * MS_PER_DAY;
  const dueDate = formatUtcDay(dueMs);

  // Medium enterprises and Wholesale/Retail Traders are outside Sec 37(2)(g) & Sec 16
  if (
    input.category === "medium" ||
    input.category === "trader" ||
    input.category === "unregistered"
  ) {
    const reason =
      input.category === "trader"
        ? "Wholesale/retail traders hold Udyam for priority-sector lending only; excluded from Sec 37(2)(g) & Sec 16."
        : input.category === "medium"
          ? "Medium enterprises are excluded from Sec 37(2)(g) / 43B(h) & Sec 16 interest."
          : "Unregistered suppliers are outside MSMED Sec 15/16 & Sec 37(2)(g).";
    return {
      input,
      covered: false,
      effectiveCreditDays,
      dueDate,
      status: "EXCLUDED",
      statusLabel: "Excluded",
      disallowedInr: 0,
      extraTaxInr: 0,
      overdueDays: 0,
      section16InterestInr: 0,
      interestSlices: [],
      note: reason,
    };
  }

  const amount = Math.max(0, input.amountInr);
  const taxRate = Math.max(0, options.taxRatePct) / 100;
  const interestEndDate = payMs !== null ? formatUtcDay(payMs) : options.asOfDate;
  const interest = computeSection16Interest(amount, dueDate, interestEndDate);

  // Case 1: Paid on or before due date
  if (payMs !== null && payMs <= dueMs) {
    const isAprilSafe = dueMs > fyEndMs && payMs > fyEndMs;
    return {
      input,
      covered: true,
      effectiveCreditDays,
      dueDate,
      status: isAprilSafe ? "DEDUCTIBLE_APRIL_SAFE" : "PAID_ON_TIME",
      statusLabel: isAprilSafe ? "Safe (Paid in April window)" : "Paid on time",
      disallowedInr: 0,
      extraTaxInr: 0,
      overdueDays: 0,
      section16InterestInr: 0,
      interestSlices: [],
      note: isAprilSafe
        ? `Due date (${dueDate}) fell after ${options.fyEndDate} and payment landed within the statutory window — deductible in this FY.`
        : "Paid within statutory MSMED Sec 15 window. Fully deductible.",
    };
  }

  // Case 2: Paid late, but on or before March 31 FY close
  if (payMs !== null && payMs > dueMs && payMs <= fyEndMs) {
    return {
      input,
      covered: true,
      effectiveCreditDays,
      dueDate,
      status: "PAID_LATE_DEDUCTIBLE",
      statusLabel: "Deductible (Sec 16 interest due)",
      disallowedInr: 0,
      extraTaxInr: 0,
      overdueDays: interest.overdueDays,
      section16InterestInr: interest.totalInterestInr,
      interestSlices: interest.slices,
      note: `Paid late (${interest.overdueDays}d) but before ${options.fyEndDate} — principal is deductible; Sec 16 interest is permanently non-deductible u/s 23.`,
    };
  }

  // Case 3: Unpaid as of Mar 31, OR paid after Mar 31 past due date
  if (dueMs <= fyEndMs) {
    return {
      input,
      covered: true,
      effectiveCreditDays,
      dueDate,
      status: "DISALLOWED",
      statusLabel: "Disallowed u/s 37(2)(g)",
      disallowedInr: round2(amount),
      extraTaxInr: round2(amount * taxRate),
      overdueDays: interest.overdueDays,
      section16InterestInr: interest.totalInterestInr,
      interestSlices: interest.slices,
      note:
        payMs !== null
          ? `Overdue before ${options.fyEndDate} and paid after year-end — disallowed for this FY (deductible only in year paid).`
          : `Due ${dueDate}. Pay on or before ${options.fyEndDate} or lose ₹${round2(amount).toLocaleString("en-IN")} deduction this FY.`,
    };
  }

  // Case 4: Unpaid, but due date is AFTER March 31
  return {
    input,
    covered: true,
    effectiveCreditDays,
    dueDate,
    status: "PENDING_WITHIN_WINDOW",
    statusLabel: "Within window (pay by due date)",
    disallowedInr: 0,
    extraTaxInr: 0,
    overdueDays: interest.overdueDays,
    section16InterestInr: interest.totalInterestInr,
    interestSlices: interest.slices,
    note: `Still within Sec 15 window on ${options.fyEndDate}. Pay on or before ${dueDate} to keep full FY deduction.`,
  };
}

export function auditMsmeBatch(
  rows: MsmeInvoiceInput[],
  options: MsmeAuditOptions
): MsmeBatchAudit {
  const items = rows.map((r) => auditMsmeInvoice(r, options));
  let coveredCount = 0;
  let excludedCount = 0;
  let disallowedCount = 0;
  let disallowedInr = 0;
  let extraTaxInr = 0;
  let totalSection16InterestInr = 0;
  let totalCoveredAmountInr = 0;
  let payBeforeMar31Inr = 0;

  for (const item of items) {
    if (item.covered) {
      coveredCount += 1;
      totalCoveredAmountInr += Math.max(0, item.input.amountInr);
    } else if (item.status === "EXCLUDED") {
      excludedCount += 1;
    }
    if (item.status === "DISALLOWED") {
      disallowedCount += 1;
      disallowedInr += item.disallowedInr;
      extraTaxInr += item.extraTaxInr;
      if (!item.input.paymentDate) {
        payBeforeMar31Inr += Math.max(0, item.input.amountInr);
      }
    }
    totalSection16InterestInr += item.section16InterestInr;
  }

  return {
    items,
    totals: {
      invoiceCount: items.length,
      coveredCount,
      excludedCount,
      disallowedCount,
      disallowedInr: round2(disallowedInr),
      extraTaxInr: round2(extraTaxInr),
      totalSection16InterestInr: round2(totalSection16InterestInr),
      totalCoveredAmountInr: round2(totalCoveredAmountInr),
      payBeforeMar31Inr: round2(payBeforeMar31Inr),
    },
  };
}

function normalizeCategory(raw: string): MsmeCategory {
  const v = raw.trim().toLowerCase();
  if (v.includes("micro")) return "micro";
  if (v.includes("small")) return "small";
  if (v.includes("medium")) return "medium";
  if (v.includes("trad") || v.includes("retail") || v.includes("wholesale")) return "trader";
  return "unregistered";
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseMsmeCsv(text: string): {
  rows: MsmeInvoiceInput[];
  errors: string[];
} {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { rows: [], errors: ["No rows found."] };

  const first = lines[0].toLowerCase();
  const hasHeader =
    first.includes("vendor") || first.includes("amount") || first.includes("date");
  const start = hasHeader ? 1 : 0;

  const rows: MsmeInvoiceInput[] = [];
  const errors: string[] = [];

  for (let i = start; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 7) {
      errors.push(`Row ${i + 1}: expected at least 7 columns.`);
      continue;
    }
    const [id, vendorName, catRaw, acceptanceDate, agrRaw, daysRaw, amtRaw, paymentDate] =
      cols;
    const amount = Number(amtRaw.replace(/[₹,\s]/g, ""));
    if (!Number.isFinite(amount) || amount < 0) {
      errors.push(`Row ${i + 1}: invalid amount "${amtRaw}".`);
      continue;
    }
    const agreed = Number(daysRaw);
    const hasWrittenAgreement = /^(yes|y|true|1)$/i.test(agrRaw.trim());

    rows.push({
      id: id || `INV-${i}`,
      vendorName: vendorName || "Unnamed vendor",
      category: normalizeCategory(catRaw),
      acceptanceDate: acceptanceDate.trim(),
      hasWrittenAgreement,
      agreedCreditDays: Number.isFinite(agreed) && agreed > 0 ? agreed : undefined,
      amountInr: amount,
      paymentDate: paymentDate?.trim() || undefined,
    });
  }

  return { rows, errors };
}

/** Neutralizes spreadsheet formula-injection prefixes before CSV export. */
export function sanitizeCsvCell(value: string | number): string {
  const s = String(value);
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

export function exportMsmeAuditCsv(audit: MsmeBatchAudit): string {
  const headers = [
    "Invoice ID",
    "Vendor",
    "Category",
    "Acceptance Date",
    "Written Agreement",
    "Effective Credit Days",
    "Statutory Due Date",
    "Payment Date",
    "Amount (INR)",
    "Status",
    "Disallowed (INR)",
    "Extra Tax (INR)",
    "Overdue Days",
    "Sec 16 Interest (INR)",
    "Audit Note",
  ];
  const escape = (val: string | number) =>
    `"${sanitizeCsvCell(val).replace(/"/g, '""')}"`;

  const lines = [headers.map(escape).join(",")];
  for (const item of audit.items) {
    lines.push(
      [
        item.input.id,
        item.input.vendorName,
        item.input.category,
        item.input.acceptanceDate,
        item.input.hasWrittenAgreement ? "Yes" : "No",
        item.effectiveCreditDays,
        item.dueDate,
        item.input.paymentDate ?? "Unpaid",
        item.input.amountInr,
        item.statusLabel,
        item.disallowedInr,
        item.extraTaxInr,
        item.overdueDays,
        item.section16InterestInr,
        item.note,
      ]
        .map(escape)
        .join(",")
    );
  }
  return lines.join("\n");
}
