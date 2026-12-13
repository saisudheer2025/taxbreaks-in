import Link from "next/link";
import type { CapGroup, TaxBreak, TaxRegimeLabel } from "@tax-engine/core";
import { formatInr } from "@/lib/format";
import { SaveBreakButton } from "./SaveBreakButton";

const REGIME_LABELS: Record<TaxRegimeLabel, string> = {
  either: "Either regime",
  new: "New regime",
  old: "Old regime",
  special_rules: "Special rules",
  check_regime: "Check regime",
};

export function TaxBreakListCard({
  breaks,
  capGroups,
}: {
  breaks: TaxBreak[];
  capGroups: CapGroup[];
}) {
  const capMap = new Map(capGroups.map((g) => [g.id, g]));

  return (
    <div className="bg-white border border-[#e3ddd3] rounded-lg divide-y divide-[#e3ddd3]">
      {breaks.map((item) => {
        const cap = item.cap_group_id ? capMap.get(item.cap_group_id) : undefined;
        return (
          <div
            key={item.slug}
            className="p-4 sm:p-5 hover:bg-[#f7f6f2]/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex-1 min-w-0">
              <Link
                href={`/breaks/${item.slug}`}
                className="font-serif-display text-lg font-medium text-[#141413] hover:text-[#c23b22]"
              >
                {item.title}
              </Link>
              <p className="text-sm text-[#57534e] mt-1 leading-relaxed">
                {item.summary}
              </p>
              <p className="text-[11px] text-[#78716c] mt-2">
                <span className="font-medium text-[#141413]">
                  {REGIME_LABELS[item.regime]}
                </span>
                {" · "}
                <span>{item.act_2025_section}</span>
                {item.act_1961_section && <span> ({item.act_1961_section})</span>}
                {" · "}
                <span>{item.entity_types.slice(0, 3).join(", ")}</span>
                {item.itr_forms && item.itr_forms.length > 0 && (
                  <span> · {item.itr_forms.join(", ")}</span>
                )}
                {cap && (
                  <span className="text-[#92400e] font-medium">
                    {" · "}Shared cap: {cap.label}
                  </span>
                )}
              </p>
            </div>

            <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0 md:w-52">
              <div className="text-left md:text-right">
                {item.max_tax_savings_top_slab_inr !== null && (
                  <p className="text-base font-semibold text-[#141413] tabular-nums">
                    {formatInr(item.max_tax_savings_top_slab_inr)}
                  </p>
                )}
                <p className="text-xs text-[#57534e] mt-0.5 tabular-nums">
                  {item.amount_label}
                </p>
              </div>
              <div className="no-print">
                <SaveBreakButton slug={item.slug} compact />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
