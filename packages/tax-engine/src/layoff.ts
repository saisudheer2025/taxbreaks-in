/**
 * Layoff, Retrenchment, VRS, Gratuity, Leave Encashment & EPF Exit Calculator
 * Grounded verbatim in Income-tax Act, 2025:
 * - Section 18(1)(a) & 92(2)(j): Termination / modification compensation
 * - Section 19(1) Table Sl. Nos. 5-6 (Gratuity on retirement/termination),
 *   Sl. Nos. 10-11 (Retrenchment u/s 25F(b) ID Act), Sl. No. 12 (VRS ₹5,00,000),
 *   Sl. Nos. 13-14 (Leave Encashment "superannuation or otherwise")
 * - Schedule XI Part A Para 8(1)(b): <5 yr EPF exclusion on contraction/closure/cause beyond control
 * - Section 157 & Rule 73 (Form 39): Arrears / termination relief (cannot stack on Sl. 12 VRS)
 */

export interface LayoffPackageInput {
  /** Contractual/ex-gratia severance pay received from employer (INR) */
  severanceOrExGratiaInr: number;
  /** Gratuity received on termination/retirement (INR) */
  gratuityReceivedInr: number;
  /** Covered under Payment of Gratuity Act, 1972? */
  coveredUnderGratuityAct: boolean;
  /** Last drawn monthly Basic+DA (PG Act) or 10-month average Basic+DA (others) */
  monthlySalaryBasicPlusDaInr: number;
  /** Completed years of service */
  completedYearsOfService: number;
  /** Gratuity exemption previously claimed in earlier tax years (Sec 19(2)(a)) */
  priorExemptGratuityInr?: number;
  /** Cash equivalent of earned leave encashed on separation (INR) */
  leaveEncashmentReceivedInr: number;
  /** Earned leave balance days (capped at 30 days per year of actual service u/s 19 Sl. 14) */
  earnedLeaveDaysUnavailed?: number;
  /** Leave encashment exemption previously claimed in earlier tax years (Sec 19(2)(f)) */
  priorExemptLeaveInr?: number;
  /** Retrenchment compensation u/s 25F(b) Industrial Disputes Act / approved scheme (INR) */
  retrenchmentCompensationInr: number;
  /** Is recipient a qualifying "workman" under Industrial Disputes Act, 1947? */
  isIndustrialDisputesWorkman: boolean;
  /** Under a Central Govt approved special protection scheme (100% exempt u/s 19 Sl. 11)? */
  approvedCentralGovtRetrenchmentScheme?: boolean;
  /** VRS / Termination scheme compensation u/s 19 Sl. 12 & Rule 20 (INR) */
  vrsCompensationInr: number;
  /** EPF accumulated balance withdrawn (INR) */
  epfWithdrawalInr: number;
  /** Continuous EPF service >= 5 years (including transferred prior employers)? */
  epfServiceFiveOrMoreYears: boolean;
  /** Was termination due to ill-health, business contraction/closure, or cause beyond control? */
  terminatedDueToLayoffOrContraction: boolean;
  /** Is transferred directly to another EPF / notified Sec 124 NPS pension account? */
  epfTransferredToRecognisedOrNps?: boolean;
}

export interface LayoffPackageOutput {
  exemptGratuityInr: number;
  taxableGratuityInr: number;
  exemptLeaveEncashmentInr: number;
  taxableLeaveEncashmentInr: number;
  exemptRetrenchmentInr: number;
  taxableRetrenchmentInr: number;
  exemptVrsInr: number;
  taxableVrsInr: number;
  epfTaxableBalanceInr: number;
  epfTdsExpected10PctInr: number;
  taxableSeveranceInr: number;
  totalExemptExitInr: number;
  totalTaxableExitInr: number;
  alerts: string[];
}

export function computeLayoffExitPackage(
  input: LayoffPackageInput
): LayoffPackageOutput {
  const alerts: string[] = [];
  const salary = Math.max(0, input.monthlySalaryBasicPlusDaInr);
  const years = Math.max(0, Math.floor(input.completedYearsOfService));

  // 1. Gratuity (Sec 19(1) Table Sl. 5 & Sl. 6(iii))
  const gratuity = Math.max(0, input.gratuityReceivedInr);
  const notifiedGratuityCap = 2_000_000; // ₹20,00,000 notified cap
  const priorGrat = Math.max(0, input.priorExemptGratuityInr ?? 0);
  const remainingGratCap = Math.max(0, notifiedGratuityCap - priorGrat);
  const gratuityFormulaCap = input.coveredUnderGratuityAct
    ? Math.round((15 / 26) * salary * years)
    : Math.round(0.5 * salary * years);
  const exemptGratuityInr = Math.min(
    gratuity,
    gratuityFormulaCap,
    remainingGratCap
  );
  const taxableGratuityInr = Math.max(0, gratuity - exemptGratuityInr);

  // 2. Leave Encashment (Sec 19(1) Table Sl. 14 — non-Govt cap ₹25,00,000)
  const leave = Math.max(0, input.leaveEncashmentReceivedInr);
  const notifiedLeaveCap = 2_500_000;
  const priorLeave = Math.max(0, input.priorExemptLeaveInr ?? 0);
  const remainingLeaveCap = Math.max(0, notifiedLeaveCap - priorLeave);
  const tenMonthsSalaryCap = Math.round(10 * salary);
  const maxCappedDays = years * 30;
  const usableDays =
    input.earnedLeaveDaysUnavailed !== undefined
      ? Math.min(maxCappedDays, Math.max(0, input.earnedLeaveDaysUnavailed))
      : maxCappedDays;
  const earnedLeaveFormulaCap =
    years > 0 ? Math.round((usableDays / 30) * salary) : 0;
  const exemptLeaveEncashmentInr = Math.min(
    leave,
    tenMonthsSalaryCap,
    earnedLeaveFormulaCap,
    remainingLeaveCap
  );
  const taxableLeaveEncashmentInr = Math.max(
    0,
    leave - exemptLeaveEncashmentInr
  );
  if (leave > 0) {
    alerts.push(
      "Sec 19 Sl. 14 retains 'whether on superannuation or otherwise'; ensure employer reports separation leave encashment correctly rather than taxing as regular severance."
    );
  }

  // 3. Retrenchment Compensation (Sec 19(1) Table Sl. 10 & 11)
  const retrench = Math.max(0, input.retrenchmentCompensationInr);
  let exemptRetrenchmentInr = 0;
  if (retrench > 0) {
    if (!input.isIndustrialDisputesWorkman) {
      alerts.push(
        "Sec 19 Sl. 10–11 exemption applies only to a statutory 'workman' under the Industrial Disputes Act, 1947; managerial/non-workman severance is generally taxed u/s 18(1)(a)."
      );
    } else if (input.approvedCentralGovtRetrenchmentScheme) {
      exemptRetrenchmentInr = retrench;
    } else {
      const idAct25FCap = Math.round((15 / 26) * salary * years);
      const notifiedRetrenchCap = 500_000; // ₹5,00,000 notified cap (Act notes >= ₹50,000)
      exemptRetrenchmentInr = Math.min(
        retrench,
        idAct25FCap,
        notifiedRetrenchCap
      );
    }
  }
  const taxableRetrenchmentInr = Math.max(0, retrench - exemptRetrenchmentInr);

  // 4. Voluntary Retirement / Termination Scheme (Sec 19(1) Table Sl. 12 & Rule 20)
  const vrs = Math.max(0, input.vrsCompensationInr);
  const exemptVrsInr = Math.min(vrs, 500_000);
  const taxableVrsInr = Math.max(0, vrs - exemptVrsInr);
  if (exemptVrsInr > 0) {
    alerts.push(
      "Sec 19(2)(e)(iii): You cannot claim Sec 157 (Form 39 / 89(1)) relief on VRS compensation where Sl. 12 exemption is availed."
    );
  }

  // 5. EPF Withdrawal (Schedule XI Part A Para 8(1) & Sec 392(7))
  const epf = Math.max(0, input.epfWithdrawalInr);
  const epfIsExempt =
    epf === 0 ||
    input.epfServiceFiveOrMoreYears ||
    input.terminatedDueToLayoffOrContraction ||
    Boolean(input.epfTransferredToRecognisedOrNps);
  const epfTaxableBalanceInr = epfIsExempt ? 0 : epf;
  const epfTdsExpected10PctInr =
    !epfIsExempt && epf >= 50_000 ? Math.round(epf * 0.1) : 0;
  if (
    epf > 0 &&
    !input.epfServiceFiveOrMoreYears &&
    input.terminatedDueToLayoffOrContraction
  ) {
    alerts.push(
      "Schedule XI Part A Para 8(1)(b): <5-year EPF withdrawal remains tax-exempt on employer contraction/closure or cause beyond employee control — attach termination letter to avoid 10% TDS u/s 392(7)."
    );
  }

  // 6. Contractual Severance / Ex-Gratia u/s 18(1)(a)
  const taxableSeveranceInr = Math.max(0, input.severanceOrExGratiaInr);
  if (taxableSeveranceInr > 0) {
    alerts.push(
      "Sec 18(1)(a) taxes termination compensation as 'profits in lieu of salary'; evaluate Sec 157 (Form 39) arrears/termination spread relief if total tax pushes into a higher slab."
    );
  }

  const totalExemptExitInr =
    exemptGratuityInr +
    exemptLeaveEncashmentInr +
    exemptRetrenchmentInr +
    exemptVrsInr +
    (epfIsExempt ? epf : 0);

  const totalTaxableExitInr =
    taxableSeveranceInr +
    taxableGratuityInr +
    taxableLeaveEncashmentInr +
    taxableRetrenchmentInr +
    taxableVrsInr +
    epfTaxableBalanceInr;

  return {
    exemptGratuityInr,
    taxableGratuityInr,
    exemptLeaveEncashmentInr,
    taxableLeaveEncashmentInr,
    exemptRetrenchmentInr,
    taxableRetrenchmentInr,
    exemptVrsInr,
    taxableVrsInr,
    epfTaxableBalanceInr,
    epfTdsExpected10PctInr,
    taxableSeveranceInr,
    totalExemptExitInr,
    totalTaxableExitInr,
    alerts,
  };
}
