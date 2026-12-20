import Link from "next/link";
import { MessageSquareHeart, ShieldAlert } from "lucide-react";
import { FeatureRequestForm } from "@/components/FeatureRequestForm";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Feedback, Tool Requests & Support — TaxBreaks.in",
  description:
    "Send feedback, request a new FY 2026–27 calculator, report a wrong rule, ask for automation support, or submit a grievance under Indian IT Rules & DPDP Act.",
  path: "/support",
});

export default function SupportPage() {
  const triageConfigured = Boolean(
    process.env.GITHUB_REPO && process.env.GITHUB_TOKEN
  );
  const githubRepo = process.env.GITHUB_REPO || null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <MessageSquareHeart className="w-4 h-4" />
          <span>Feedback &amp; Support</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          One place for feedback, tool requests &amp; help.
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Spotted a wrong rule, want a new calculator, or need help automating a tax or office workflow? Submit it below — please never share PAN, Aadhaar, bank numbers, or client files.
        </p>
      </div>

      <FeatureRequestForm
        defaultKind="feedback"
        triageConfigured={triageConfigured}
        githubRepo={githubRepo}
      />

      {/* Indian Statutory Grievance Notice (IT Rules 2021 & DPDP Act 2023) */}
      <section
        id="grievance"
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700 leading-relaxed shadow-xs"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
          <ShieldAlert className="w-4 h-4" />
          <span>Grievance Redressal &amp; Data Removal (India)</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          IT Rules, 2021 &amp; DPDP Act, 2023 Notice
        </h2>
        <p>
          TaxBreaks.in runs calculators strictly on your device and does not maintain user accounts or store uploaded tax documents. If you believe any published content is inaccurate or want an optional submitted issue/note removed, choose <strong>Grievance / Data Removal</strong> in the form above.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-600">
          <li><strong>Acknowledgment target:</strong> within 24 hours of receipt.</li>
          <li><strong>Resolution target:</strong> within 15 days of receipt (in line with India&apos;s IT Rules, 2021 &amp; DPDP grievance norms).</li>
          <li><strong>Do not send:</strong> PAN, Aadhaar, bank account numbers, OTPs, or Form 16 PDFs.</li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-4 text-xs font-semibold">
        <Link href="/privacy" className="text-emerald-700 hover:underline">
          Privacy &amp; Trust Sheet →
        </Link>
        <Link href="/terms" className="text-slate-600 hover:text-slate-900 underline">
          Terms of Use
        </Link>
        <Link href="/disclaimer" className="text-slate-600 hover:text-slate-900 underline">
          Disclaimer
        </Link>
      </div>
    </div>
  );
}
