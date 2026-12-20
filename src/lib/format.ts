export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function stripTrailingZeroes(raw: string): string {
  return raw.replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}

/**
 * Formats an INR figure into Indian conversational units
 * (e.g. 1275000 -> "₹12.75 Lakhs", 15000000 -> "₹1.5 Crores")
 * to reduce cognitive load on raw numbers with many zeroes.
 */
export function formatIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "₹0";
  const rounded = Math.round(amount);
  if (rounded >= 1_00_00_000) {
    const crores = rounded / 1_00_00_000;
    const formatted = stripTrailingZeroes(crores.toFixed(2));
    return `₹${formatted} ${formatted === "1" ? "Crore" : "Crores"}`;
  }
  if (rounded >= 1_00_000) {
    const lakhs = rounded / 1_00_000;
    const formatted = stripTrailingZeroes(lakhs.toFixed(2));
    return `₹${formatted} ${formatted === "1" ? "Lakh" : "Lakhs"}`;
  }
  if (rounded >= 1_000) {
    const thousands = rounded / 1_000;
    const formatted = stripTrailingZeroes(thousands.toFixed(1));
    return `₹${formatted} Thousand`;
  }
  return formatInr(rounded);
}

/** Builds a WhatsApp deep link sharing plain-text summary lines. */
export function formatWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats an ISO YYYY-MM-DD date into Indian standard "DD MMM YYYY"
 * (e.g. "2026-12-15" -> "15 Dec 2026") deterministically without timezone drift.
 */
export function formatIndiaDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const year = Number(m[1]);
  const monthIdx = Number(m[2]) - 1;
  const day = Number(m[3]);
  const monthName = MONTHS_SHORT[monthIdx];
  if (!monthName || day < 1 || day > 31) return isoDate;
  return `${day} ${monthName} ${year}`;
}

/**
 * Returns the statutory filing deadline summary for a break's deadline_code.
 * Used on break detail pages to tell taxpayers when to claim.
 */
export function formatDeadlineSummary(code: string): string {
  switch (code) {
    case "mar_31":
      return "Act before 31 Mar (End of Tax Year)";
    case "jun_15":
      return "From 15 Jun (Quarterly Advance Tax)";
    case "jul_31":
      return "Claim in ITR by 31 Jul";
    case "aug_31":
      return "Claim in ITR by 31 Aug (non-audit business)";
    case "oct_31":
      return "Claim by 31 Oct (Audit cases)";
    default:
      return "Available year-round / at filing";
  }
}
