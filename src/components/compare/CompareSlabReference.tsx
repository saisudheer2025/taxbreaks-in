import { ChevronDown, ExternalLink } from "lucide-react";

const NEW_SLABS = [
  ["Up to ₹4,00,000", "Nil (0%)"],
  ["₹4,00,001 to ₹8,00,000", "5%"],
  ["₹8,00,001 to ₹12,00,000", "10%"],
  ["₹12,00,001 to ₹16,00,000", "15%"],
  ["₹16,00,001 to ₹20,00,000", "20%"],
  ["₹20,00,001 to ₹24,00,000", "25%"],
  ["Above ₹24,00,000", "30%"],
] as const;

const OLD_SLABS = [
  ["Up to ₹2,50,000 (₹3L 60–79 / ₹5L 80+)", "Nil (0%)"],
  ["₹2,50,001 to ₹5,00,000", "5% (Nil if 80+)"],
  ["₹5,00,001 to ₹10,00,000", "20%"],
  ["Above ₹10,00,000", "30%"],
] as const;

export function CompareSlabReference() {
  return (
    <details className="no-print bg-white border border-slate-200/80 rounded-2xl group shadow-xs">
      <summary className="px-5 py-4 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-slate-50/70 rounded-2xl">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            See official FY 2026–27 tax slab rates
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            New Regime Sec 202(1) slabs, Old Regime slabs &amp; ₹12 Lakh zero-tax threshold
          </p>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
      </summary>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Applies to salary, FD &amp; business income. Listed equity STCG (20%) &amp; LTCG (12.5% above ₹1.25L) use special rates.
          </span>
          <a
            href="https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act-faq"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline whitespace-nowrap"
          >
            Official ITD Transition FAQs
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-900">
              New Regime Slabs (Default, all ages)
            </div>
            <table className="w-full text-xs tabular-nums">
              <tbody className="divide-y divide-slate-100">
                {NEW_SLABS.map(([band, rate]) => (
                  <tr key={band}>
                    <td className="px-4 py-2 text-slate-800">{band}</td>
                    <td className="px-4 py-2 text-right font-semibold text-slate-900 whitespace-nowrap">
                      {rate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-900">
              Old Regime Slabs (Opt-out)
            </div>
            <table className="w-full text-xs tabular-nums">
              <tbody className="divide-y divide-slate-100">
                {OLD_SLABS.map(([band, rate]) => (
                  <tr key={band}>
                    <td className="px-4 py-2 text-slate-800">{band}</td>
                    <td className="px-4 py-2 text-right font-semibold text-slate-900 whitespace-nowrap">
                      {rate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-2.5 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-100">
              Resident rebate u/s 156: ₹0 slab tax up to ₹12,00,000 (New Regime) or ₹5,00,000 (Old Regime).
            </p>
          </div>
        </div>
      </div>
    </details>
  );
}
