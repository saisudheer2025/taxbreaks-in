import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 text-xs">
          <div>
            <p className="text-sm font-bold text-slate-900">
              TaxBreaks<span className="text-emerald-600">.in</span>
            </p>
            <p className="text-slate-500 mt-2 leading-relaxed max-w-xs">
              Plain-English Indian tax calculators and source-linked rules for FY 2026–27. Zero AI training — inputs stay inside your browser.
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
                <Link href="/tools/msme" className="hover:text-emerald-600 font-medium text-emerald-700">
                  MSME 37(2)(g) / 18.75% Auditor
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
                <Link href="/tools" className="hover:text-emerald-600 font-medium">
                  View all 10 tools →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
              Guides &amp; Rules
            </h2>
            <ul className="space-y-2 text-slate-600">
              <li>
                <Link href="/directory" className="hover:text-emerald-600">
                  412 Tax Savers Directory
                </Link>
              </li>
              <li>
                <Link href="/calendar" className="hover:text-emerald-600">
                  FY 2026–27 Tax Deadlines
                </Link>
              </li>
              <li>
                <Link href="/crosswalk" className="hover:text-emerald-600">
                  1961 ↔ 2025 Section Map
                </Link>
              </li>
              <li>
                <Link href="/changes" className="hover:text-emerald-600">
                  What Changed in 2026–27
                </Link>
              </li>
              <li>
                <Link href="/ai-safety" className="hover:text-emerald-600">
                  AI Safety &amp; DPDP 2027 Guide
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">
              Trust &amp; System Health
            </h2>
            <ul className="space-y-2 text-slate-600">
              <li>
                <Link href="/privacy" className="hover:text-emerald-600">
                  Privacy &amp; 9-Point Trust Sheet
                </Link>
              </li>
              <li>
                <Link href="/updates" className="hover:text-emerald-600">
                  Official Updates &amp; Sync Health
                </Link>
              </li>
              <li>
                <Link href="/sources" className="hover:text-emerald-600">
                  Official GoI Sources
                </Link>
              </li>
              <li>
                <Link href="/skills" className="hover:text-emerald-600">
                  AI Skills &amp; Prompts
                </Link>
              </li>
              <li>
                <Link href="/all" className="hover:text-emerald-600">
                  Full A–Z Index
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>TaxBreaks.in — Independent plain-English tax reference for India.</span>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/privacy" className="hover:text-slate-900">
              Privacy
            </Link>
            <Link href="/disclaimer" className="hover:text-slate-900">
              Disclaimer
            </Link>
            <Link href="/how-we-list" className="hover:text-slate-900">
              How we verify
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
