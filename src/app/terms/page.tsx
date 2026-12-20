import Link from "next/link";
import { Scale } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Terms of Use — TaxBreaks.in",
  description:
    "Plain-English Terms of Use for TaxBreaks.in under Indian law: educational scope, acceptable use, intellectual property, liability limits, and grievance redressal.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
          <Scale className="w-4 h-4" />
          <span>Terms of Use</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Plain-English Terms of Use
        </h1>
        <p className="text-sm text-slate-500">
          Effective &amp; last reviewed: 20 Dec 2026
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 text-sm text-slate-700 leading-relaxed shadow-xs">
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">1. Educational purpose only</h2>
          <p>
            TaxBreaks.in provides free FY 2026–27 Indian income tax references and on-device calculators based on the Income-tax Act, 2025, Finance Act, 2026, and Income-tax Rules, 2026. It is not affiliated with the Income Tax Department, CBDT, or Government of India, and does not constitute tax filing, legal, or Chartered Accountant (CA) advice.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">2. Acceptable use</h2>
          <p>
            You may use TaxBreaks.in freely for personal tax planning, learning, and professional CA/CMA/CS reference work. You may not run abusive automated scraping, attempt to bypass security controls, or present this site as an official government portal.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">3. Privacy &amp; no personal uploads</h2>
          <p>
            All calculators run locally in your browser with zero AI training and zero server file uploads. Read our full{" "}
            <Link href="/privacy" className="text-emerald-700 font-semibold hover:underline">
              Privacy &amp; Trust Sheet
            </Link>{" "}
            for details. Never submit PAN, Aadhaar, bank numbers, or passwords in any feedback form.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">4. Accuracy &amp; limitation of liability</h2>
          <p>
            Every effort is made to keep rules aligned with primary Gazette PDFs and CBDT notifications. However, tax laws change frequently and the site is provided &ldquo;as is&rdquo; without warranties of completeness. Verify final figures on the official e-Filing portal before filing; TaxBreaks.in is not liable for filing penalties, interest, or losses arising from reliance on estimates.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">5. Governing law &amp; grievances</h2>
          <p>
            These terms are governed by the laws of India, including the Information Technology Act, 2000 (and IT Rules, 2021) and the Digital Personal Data Protection Act, 2023. Disputes are subject to the jurisdiction of competent courts in India. To raise a correction, complaint, or removal request, use our{" "}
            <Link href="/support#grievance" className="text-emerald-700 font-semibold hover:underline">
              Grievance &amp; Support page
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-4 text-xs font-semibold">
        <Link href="/privacy" className="text-emerald-700 hover:underline">
          Privacy &amp; Trust →
        </Link>
        <Link href="/disclaimer" className="text-slate-600 hover:text-slate-900 underline">
          Disclaimer
        </Link>
        <Link href="/support" className="text-slate-600 hover:text-slate-900 underline">
          Feedback &amp; Support
        </Link>
      </div>
    </div>
  );
}
