/**
 * Section 10(13A) (1961 Act) / Schedule III [Table: Sl. No. 11] (2025 Act)
 * & Rule 279 of Notified Income-tax Rules, 2026
 * House Rent Allowance (HRA) exemption — Old Tax Regime only.
 *
 * Rule 279 sets the 50% metro salary cap for 8 cities:
 * Mumbai, Kolkata, Delhi, Chennai, Hyderabad, Pune, Ahmedabad, and Bengaluru.
 */
export const RULE_279_METRO_CITIES = [
  "mumbai",
  "kolkata",
  "delhi",
  "chennai",
  "hyderabad",
  "pune",
  "ahmedabad",
  "bengaluru",
] as const;

const CITY_ALIASES: Record<string, (typeof RULE_279_METRO_CITIES)[number]> = {
  bangalore: "bengaluru",
  "new delhi": "delhi",
  ncr: "delhi",
  calcutta: "kolkata",
  madras: "chennai",
  bombay: "mumbai",
};

export function isRule279MetroCity(city?: string | null): boolean {
  if (!city) return false;
  const normalized = city.trim().toLowerCase();
  if ((RULE_279_METRO_CITIES as readonly string[]).includes(normalized)) {
    return true;
  }
  return normalized in CITY_ALIASES;
}

export interface HraInput {
  hraReceivedInr: number;
  basicPlusDaInr: number;
  annualRentPaidInr: number;
  isMetroCity?: boolean;
  /** Optional city name checked against Income-tax Rules, 2026 Rule 279 (8 metros) */
  city?: string;
}

export function computeHraExemption(input: HraInput): number {
  const hraReceived = Math.max(0, input.hraReceivedInr);
  const basicPlusDa = Math.max(0, input.basicPlusDaInr);
  const rentPaid = Math.max(0, input.annualRentPaidInr);

  if (hraReceived === 0 || basicPlusDa === 0 || rentPaid === 0) {
    return 0;
  }

  const metroApplies =
    input.city !== undefined
      ? isRule279MetroCity(input.city)
      : Boolean(input.isMetroCity);

  const rentOverTenPctBasic = Math.max(0, rentPaid - 0.1 * basicPlusDa);
  const citySalaryCap = (metroApplies ? 0.5 : 0.4) * basicPlusDa;

  return Math.round(Math.min(hraReceived, rentOverTenPctBasic, citySalaryCap));
}
