/**
 * Resolves the canonical public origin for metadata, sitemaps, robots.txt, and reminder emails.
 * Falls back cleanly to VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL before localhost.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const prodVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodVercel) return `https://${prodVercel.replace(/^https?:\/\//, "")}`;

  const previewVercel = process.env.VERCEL_URL?.trim();
  if (previewVercel) return `https://${previewVercel.replace(/^https?:\/\//, "")}`;

  return "http://localhost:3000";
}

/**
 * Current IST (+05:30) calendar date in YYYY-MM-DD.
 */
export function getTodayIstIso(): string {
  const istMs = Date.now() + 330 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

const PAN_RE = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/i;
const FORMATTED_AADHAAR_RE = /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/;

/**
 * Checks whether user-submitted feedback/triage text contains PAN or formatted Aadhaar strings.
 */
export function containsSensitiveIdPattern(text: string): string | null {
  if (PAN_RE.test(text)) {
    return "Please remove any PAN number before submitting to our public triage queue.";
  }
  if (FORMATTED_AADHAAR_RE.test(text)) {
    return "Please remove any 12-digit Aadhaar number before submitting.";
  }
  return null;
}
