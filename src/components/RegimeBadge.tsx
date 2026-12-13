import type { TaxRegimeLabel } from "@tax-engine/core";

const REGIME_STYLES: Record<
  TaxRegimeLabel,
  { label: string; classes: string }
> = {
  either: {
    label: "Either regime",
    classes: "bg-[#f0fdf4] text-[#166534] border-[#bbf7d0]",
  },
  new: {
    label: "New regime",
    classes: "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]",
  },
  old: {
    label: "Old regime",
    classes: "bg-[#fffbeb] text-[#92400e] border-[#fde68a]",
  },
  special_rules: {
    label: "Special rules",
    classes: "bg-[#f5f3ff] text-[#5b21b6] border-[#ddd6fe]",
  },
  check_regime: {
    label: "Check regime",
    classes: "bg-[#fdf2f0] text-[#a83226] border-[#fecaca]",
  },
};

export function RegimeBadge({ regime }: { regime: TaxRegimeLabel }) {
  const style = REGIME_STYLES[regime];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${style.classes}`}
    >
      {style.label}
    </span>
  );
}
