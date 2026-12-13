import type { CapConflictGroup, CapGroup, TaxBreak } from "./types";

/**
 * Shared-Cap Conflict Detector:
 * Prevents taxpayers from falsely assuming multiple saved tax breaks
 * (e.g., PPF + ELSS + EPF + Home Loan Principal under Section 123 / 80C)
 * stack beyond their single shared statutory cap.
 */
export function detectCapConflicts(
  savedBreaks: TaxBreak[],
  capGroups: CapGroup[]
): CapConflictGroup[] {
  const capMap = new Map(capGroups.map((g) => [g.id, g]));
  const grouped = new Map<string, TaxBreak[]>();

  for (const item of savedBreaks) {
    if (!item.cap_group_id) continue;
    const list = grouped.get(item.cap_group_id) ?? [];
    list.push(item);
    grouped.set(item.cap_group_id, list);
  }

  const conflicts: CapConflictGroup[] = [];

  for (const [capGroupId, matchedBreaks] of grouped.entries()) {
    const capGroup = capMap.get(capGroupId);
    if (!capGroup) continue;

    const naiveSumClaimInr = matchedBreaks.reduce(
      (sum, item) => sum + (item.max_claim_amount_inr ?? capGroup.shared_limit_inr),
      0
    );
    const effectiveCapInr = capGroup.shared_limit_inr;
    const isOverlapping = matchedBreaks.length > 1;
    const overstatedByInr = Math.max(0, naiveSumClaimInr - effectiveCapInr);

    conflicts.push({
      capGroup,
      matchedBreaks: matchedBreaks.map((b) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        max_claim_amount_inr: b.max_claim_amount_inr,
        regime: b.regime,
      })),
      naiveSumClaimInr,
      effectiveCapInr,
      isOverlapping,
      overstatedByInr,
    });
  }

  return conflicts.sort((a, b) => b.overstatedByInr - a.overstatedByInr);
}
