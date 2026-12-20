import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Privacy Policy (Zero Data Collection)",
  description:
    "Plain-English privacy policy for TaxBreaks.in: all tax calculator inputs, Form 16 imports, and saved checklists stay inside your browser.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <ShieldCheck className="w-4 h-4" />
          <span>Privacy Policy</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Your financial data never leaves your browser.
        </h1>
        <p className="text-sm text-slate-500">
          Last reviewed: 19 Dec 2026
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-sm text-slate-700 leading-relaxed shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-1">
            1. Calculators &amp; Form 16 / CSV / JSON imports
          </h2>
          <p>
            Every calculation on <code>/compare</code> and <code>/tools/*</code> runs locally in JavaScript inside your browser. Uploaded Form 16 PDFs, CSVs, and ITD prefill JSON files are parsed strictly client-side (via <code>unpdf</code>) and are never uploaded to our servers or third parties.
          </p>
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 mb-1">
            2. Local browser storage (`localStorage`)
          </h2>
          <p>
            Your saved tax-saver checklist (<code>/saved</code>) and calculator inputs are stored solely in your device&apos;s browser <code>localStorage</code> so you can return later without creating an account. You can clear all saved items or reset the calculator at any time from those pages or via your browser&apos;s site-data settings.
          </p>
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 mb-1">
            3. Analytics, trackers &amp; fonts
          </h2>
          <p>
            TaxBreaks.in uses <strong>zero</strong> third-party analytics scripts, advertising pixels, or external font CDNs. Fonts are self-hosted, and strict Content Security Policy headers restrict browser connections to <code>&apos;self&apos;</code>.
          </p>
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 mb-1">
            4. Optional email reminders &amp; reports
          </h2>
          <p>
            Only if you explicitly opt in to deadline reminders on <code>/calendar</code> or submit a correction report is that specific email/message sent to our API route. Never enter PAN, Aadhaar, or bank account numbers in public feedback or report forms.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 text-xs font-semibold">
        <Link href="/disclaimer" className="text-emerald-700 hover:underline">
          Read Disclaimer →
        </Link>
        <Link href="/how-we-list" className="text-slate-600 hover:text-slate-900 underline">
          How we verify tax rules
        </Link>
      </div>
    </div>
  );
}
