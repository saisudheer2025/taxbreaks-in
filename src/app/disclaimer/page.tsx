import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Disclaimer — Educational Estimator, Not CA Advice",
  description:
    "Important disclaimer for TaxBreaks.in FY 2026–27 Indian income tax calculators, summaries, and statutory mappings.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
          <AlertCircle className="w-4 h-4" />
          <span>Disclaimer</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Educational tax estimator — not professional CA advice.
        </h1>
        <p className="text-sm text-slate-500">
          Last reviewed: 19 Dec 2026
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-sm text-slate-700 leading-relaxed shadow-xs">
        <p>
          TaxBreaks.in is an independent, free educational reference covering Indian Tax Year / FY 2026–27 under the Income-tax Act, 2025, Finance Act, 2026, and Income-tax Rules, 2026. It is <strong>not</strong> affiliated with the Income Tax Department, CBDT, or the Government of India.
        </p>
        <p>
          While every formula and rule links to primary Gazette PDFs and official notifications, automated feed checks can fail or lag behind newly issued circulars. Before filing your return or making financial commitments, verify your figures against the official e-Filing portal and consult a qualified Chartered Accountant (CA).
        </p>
        <p>
          Maximum savings figures shown on individual tax-break pages represent theoretical top-slab ceilings assuming zero competing deductions or shared-cap exhaustion.
        </p>
      </section>

      <div className="flex flex-wrap gap-3 text-xs font-semibold">
        <Link href="/sources" className="text-emerald-700 hover:underline">
          View primary GoI sources →
        </Link>
        <Link href="/privacy" className="text-slate-600 hover:text-slate-900 underline">
          Privacy Policy
        </Link>
      </div>
    </div>
  );
}
