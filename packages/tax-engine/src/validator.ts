/**
 * Strict PII & Tax-Year Input Validator for CLI & Agent Workflows
 * Rejects payloads carrying PAN, TAN, formatted Aadhaar numbers, bank account fields,
 * or non-existent tax-year labels (such as "AY 2027-28") before math executes.
 */

export class TaxInputValidationError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "TaxInputValidationError";
    this.code = code;
  }
}

const PAN_REGEX = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/;
const TAN_REGEX = /\b[A-Z]{4}[0-9]{5}[A-Z]\b/;
const AADHAAR_SPACED_REGEX = /\b[2-9][0-9]{3}[\s-][0-9]{4}[\s-][0-9]{4}\b/;
const SENSITIVE_KEY_REGEX =
  /^(pan|tan|aadhaar|aadhar|bankaccount|accountnumber|account_no|ifsc|passport)$/i;
const BAD_YEAR_REGEX = /\bAY\s*2027[\s\-–]28\b/i;

function scanValueForPiiOrBadYear(val: unknown, keyPath: string): void {
  if (val === null || val === undefined) return;

  if (typeof val === "number") {
    if (!Number.isFinite(val)) {
      throw new TaxInputValidationError(
        "INVALID_NUMBER",
        `Non-finite numeric value at "${keyPath}".`
      );
    }
    if (val < 0) {
      throw new TaxInputValidationError(
        "NEGATIVE_AMOUNT",
        `Negative monetary/day figure is invalid at "${keyPath}" (${val}).`
      );
    }
    return;
  }

  if (typeof val === "string") {
    const trimmed = val.trim();
    if (PAN_REGEX.test(trimmed)) {
      throw new TaxInputValidationError(
        "PII_PAN_DETECTED",
        `Refusing input at "${keyPath}": looks like a PAN. Redact or use pseudonyms like "EMPLOYER-01" before running computations.`
      );
    }
    if (TAN_REGEX.test(trimmed)) {
      throw new TaxInputValidationError(
        "PII_TAN_DETECTED",
        `Refusing input at "${keyPath}": looks like a TAN. Redact deductor IDs before running computations.`
      );
    }
    if (AADHAAR_SPACED_REGEX.test(trimmed)) {
      throw new TaxInputValidationError(
        "PII_AADHAAR_DETECTED",
        `Refusing input at "${keyPath}": looks like an Aadhaar number. Never pass Aadhaar numbers to AI tools.`
      );
    }
    if (BAD_YEAR_REGEX.test(trimmed)) {
      throw new TaxInputValidationError(
        "INVALID_TAX_YEAR",
        `Refusing input at "${keyPath}": FY 2026-27 under the Income-tax Act, 2025 is designated "Tax Year 2026-27", not "AY 2027-28".`
      );
    }
    return;
  }

  if (Array.isArray(val)) {
    val.forEach((item, index) => {
      scanValueForPiiOrBadYear(item, `${keyPath}[${index}]`);
    });
    return;
  }

  if (typeof val === "object") {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (SENSITIVE_KEY_REGEX.test(k.replace(/[\s_-]/g, ""))) {
        throw new TaxInputValidationError(
          "PII_KEY_DETECTED",
          `Refusing field "${keyPath ? `${keyPath}.` : ""}${k}": personal/banking identifiers are never required for statutory tax math.`
        );
      }
      if (
        (k === "taxYear" || k === "financialYear" || k === "financial_year") &&
        typeof v === "string" &&
        !["2026-27", "2025-26"].includes(v.trim())
      ) {
        throw new TaxInputValidationError(
          "UNSUPPORTED_YEAR",
          `Unsupported year "${v}" at "${k}". Supported values: "2026-27" (Tax Year 2026-27) or "2025-26".`
        );
      }
      scanValueForPiiOrBadYear(v, keyPath ? `${keyPath}.${k}` : k);
    }
  }
}

/**
 * Validates that arbitrary JSON payloads contain zero PII patterns (PAN/TAN/Aadhaar/bank keys),
 * zero negative numbers, and valid Indian Tax Year identifiers.
 */
export function assertNoPiiOrInvalidYear<T>(payload: T): T {
  scanValueForPiiOrBadYear(payload, "input");
  return payload;
}
