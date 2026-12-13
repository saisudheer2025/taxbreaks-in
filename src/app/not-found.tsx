import Link from "next/link";
import { Calculator, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
        404 · Provision or Page Not Found
      </p>
      <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
        We couldn’t find that page
      </h1>
      <p className="text-sm sm:text-base text-[#57534e] leading-relaxed">
        The section slug or link may have moved during the 1961 ↔ 2025 Income-tax Act transition. Try searching the full directory or opening the estimator.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28]"
        >
          <Home className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>
        <Link
          href="/crosswalk"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#e3ddd3] bg-white text-sm font-medium text-[#141413] hover:bg-[#efece4]"
        >
          <Search className="w-4 h-4 text-[#c23b22]" />
          <span>1961 ↔ 2025 Crosswalk</span>
        </Link>
        <Link
          href="/compare"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#e3ddd3] bg-white text-sm font-medium text-[#141413] hover:bg-[#efece4]"
        >
          <Calculator className="w-4 h-4 text-[#c23b22]" />
          <span>Regime Calculator</span>
        </Link>
      </div>
    </div>
  );
}
