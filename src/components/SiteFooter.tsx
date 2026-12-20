import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-5 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900">
              TaxBreaks<span className="text-emerald-600">.in</span>
            </p>
            <p className="text-slate-500 mt-1">
              Plain-English Indian tax tools for FY 2026–27 · Zero AI training · Stays on your device.
            </p>
          </div>

          {/* 5 Core Pages */}
          <nav aria-label="Core pages" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium text-slate-700">
            <Link href="/" className="hover:text-emerald-700">
              Home
            </Link>
            <Link href="/compare" className="hover:text-emerald-700">
              Compare
            </Link>
            <Link href="/directory" className="hover:text-emerald-700">
              Tax Savers
            </Link>
            <Link href="/tools" className="hover:text-emerald-700">
              Tools
            </Link>
            <Link href="/calendar" className="hover:text-emerald-700">
              Deadlines
            </Link>
          </nav>
        </div>

        {/* Quiet Trust, Legal & Health Links */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
          <span>Independent tax reference for India.</span>
          <nav aria-label="Trust, legal, and support" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link href="/privacy" className="hover:text-slate-900">
              Privacy &amp; Trust
            </Link>
            <Link href="/ai-safety" className="hover:text-slate-900">
              AI Safety
            </Link>
            <Link href="/updates" className="hover:text-slate-900">
              Official Updates
            </Link>
            <Link href="/terms" className="hover:text-slate-900">
              Terms
            </Link>
            <Link href="/disclaimer" className="hover:text-slate-900">
              Disclaimer
            </Link>
            <Link href="/support" className="hover:text-slate-900">
              Feedback &amp; Support
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
