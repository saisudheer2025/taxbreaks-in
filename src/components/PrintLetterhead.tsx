import { formatIndiaDate } from "@/lib/format";
import { getTodayIstIso } from "@/lib/site-url";

export function PrintLetterhead({
  subtitle,
}: {
  subtitle: string;
}) {
  const printedDate = formatIndiaDate(getTodayIstIso());

  return (
    <div className="print-only border-b-2 border-black pb-3 mb-5">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="text-[9pt] font-bold uppercase tracking-widest">
            TaxBreaks.in · FY 2026–27 Statutory Reference
          </p>
          <p className="font-serif-display text-[15pt] font-semibold mt-0.5">
            {subtitle}
          </p>
        </div>
        <div className="text-right text-[8.5pt] tabular-nums">
          <p>Tax Year: FY 2026–27 (IT Act, 2025)</p>
          <p>Generated: {printedDate} IST</p>
          <p className="text-[7.5pt] text-[#525252]">Information only — verify before portal submission</p>
        </div>
      </div>
    </div>
  );
}
