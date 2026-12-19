import { z } from "zod";

/**
 * Compute cost-record & cost-audit applicability per Companies (Cost Records &
 * Audit) Rules, 2014 (Rule 3 & Rule 4), as amended.
 *
 * Rule 3 (Cost Records): Covered sector + overall turnover ₹35Cr+ in preceding FY.
 *   MSME excluded.
 *
 * Rule 4 (Cost Audit): Both limbs must pass:
 *   Table A (Regulated): overall ₹50Cr+ AND covered product ₹25Cr+
 *   Table B (Non-Regulated): overall ₹100Cr+ AND covered product ₹35Cr+
 *
 * Deadlines:
 *   CRA-2: within 30 days of Board meeting OR 180 days of FY start (whichever earlier).
 *   CRA-3: within 180 days of FY close.
 *   CRA-4: within 30 days of CRA-3.
 */
export function computeApplicability(
  sectorTable: string,
  turnoverCr: number,
  boardMeetingDate?: string,
) {
  const cra1 =
    sectorTable !== "NONE" && turnoverCr >= 35; // ₹35Cr threshold

  let costAudit = false;
  if (cra1) {
    if (sectorTable === "TABLE_A_REG") {
      // Regulated: overall ₹50Cr+ AND covered ₹25Cr+
      // For MVP we approximate covered = overall (user refines later)
      costAudit = turnoverCr >= 50;
    } else if (sectorTable === "TABLE_B_NONREG") {
      // Non-regulated: overall ₹100Cr+ AND covered ₹35Cr+
      costAudit = turnoverCr >= 100;
    }
  }

  let cra2: string | undefined;
  let cra3: string | undefined;
  let cra4: string | undefined;

  if (boardMeetingDate) {
    const bm = new Date(boardMeetingDate + "T00:00:00");
    const fyStart = new Date(bm.getFullYear(), 3, 1); // FY starts 1 April

    // CRA-2: within 30 days of BM OR 180 days of FY start, whichever earlier
    const cra2FromBm = addDays(bm, 30);
    const cra2FromFyStart = addDays(fyStart, 180);
    const cra2Date = cra2FromBm < cra2FromFyStart ? cra2FromBm : cra2FromFyStart;
    cra2 = formatISO(cra2Date);

    // CRA-3: within 180 days of FY close (31 March next year)
    const fyClose = new Date(bm.getFullYear() + 1, 2, 31); // 31 March
    cra3 = formatISO(addDays(fyClose, 180));

    // CRA-4: within 30 days of CRA-3
    cra4 = formatISO(addDays(new Date(cra3), 30));
  }

  return { cra1: Boolean(cra1), costAudit: Boolean(costAudit), cra2, cra3, cra4 };
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const clientFormSchema = z.object({
  legal_name: z.string().min(2, "Legal name is required"),
  trade_name: z.string().optional(),
  cin: z.string().optional(),
  gstin: z.string().optional(),
  pan: z.string().optional(),
  sector_table: z.enum(["TABLE_A_REG", "TABLE_B_NONREG", "NONE"]),
  prev_fy_turnover_cr: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : Number(val)),
    z.number().nonnegative().optional(),
  ),
  board_meeting_date: z.string().optional(),
});
