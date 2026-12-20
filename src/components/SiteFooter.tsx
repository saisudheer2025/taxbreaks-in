import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-8 text-xs">
          <div>
            <p className="text-sm font-bold text-slate-900">
              TaxBreaks<span className="text-emerald-600">.in</span>
            </p>
            <p className="text-slate-500 mt-2 leading-relaxed max-w-xs">
              Plain-English Indian tax calculators and source-linked tax savers for FY 2026–27. Your calculator inputs stay inside your browser.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
              Popular Tools
            </h2>
            <ul className="space-y-2 text-slate-600">
              <li>
                <Link href="/compare" className="hover:text-emerald-600">
                  Old vs. New Regime Calculator
                </Link>
              </li>
              <li>
                <Link href="/tools/capital-loss" className="hover:text-emerald-600">
                  Stock &amp; MF Capital Gains
                </Link>
              </li>
              <li>
                <Link href="/tools/layoff-gratuity" className="hover:text-emerald-600">
                  Layoff, Gratuity &amp; EPF
                </Link>
              </li>
              <li>
                <Link href="/tools/advance-tax" className="hover:text-emerald-600">
                  Advance Tax &amp; Interest
                </Link>
              </li>
              <li>
                <Link href="/tools" className="hover:text-emerald-600 font-medium">
                  View all 10 tools →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
              Rules, Deadlines &amp; Trust
            </h2>
            <ul className="space-y-2 text-slate-600">
              <li>
                <Link href="/directory" className="hover:text-emerald-600">
                  Full 412 Tax Savers Directory
                </Link>
              </li>
              <li>
                <Link href="/calendar" className="hover:text-emerald-600">
                  FY 2026–27 Tax Deadlines
                </Link>
              </li>
              <li>
                <Link href="/updates" className="hover:text-emerald-600">
                  Official Tax Updates
                </Link>
              </li>
              <li>
                <Link href="/crosswalk" className="hover:text-emerald-600">
                  1961 ↔ 2025 Section Map
                </Link>
              </li>
              <li>
                <Link href="/sources" className="hover:text-emerald-600">
                  Official GoI Sources &amp; Open Data
                </Link>
              </li>
              <li className="pt-1 flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-slate-500">
                <Link href="/how-we-list" className="hover:text-emerald-600 underline underline-offset-2">
                  About &amp; Methodology
                </Link>
                <span>·</span>
                <Link href="/privacy" className="hover:text-emerald-600 underline underline-offset-2">
                  Privacy
                </Link>
                <span>·</span>
                <Link href="/disclaimer" className="hover:text-emerald-600 underline underline-offset-2">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 text-xs text-slate-500 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <p>
            Educational estimator, not legal/CA advice · Indian Tax Year 2026–27 (Income-tax Act, 2025 &amp; Finance Act, 2026).
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] shrink-0">
            <span className="text-slate-400">Open JSON:</span>
            <a href="/breaks.json" className="hover:text-slate-900 underline underline-offset-2">
              breaks.json
            </a>
            <span>·</span>
            <a href="/updates.json" className="hover:text-slate-900 underline underline-offset-2">
              updates.json
            </a>
            <span>·</span>
            <a href="/llms.txt" className="hover:text-slate-900 underline underline-offset-2">
              llms.txt
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
