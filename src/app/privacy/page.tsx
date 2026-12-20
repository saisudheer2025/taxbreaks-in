import Link from "next/link";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Privacy & Trust Sheet (Zero AI Training · Zero Data Collection)",
  description:
    "Plain-English privacy and DPDP 2027 trust sheet for TaxBreaks.in: all tax calculators, Form 16 PDFs, and MSME CSVs stay strictly inside your browser with zero AI training.",
  path: "/privacy",
});

const TRUST_CHECKLIST = [
  {
    q: "Is my data used to train AI?",
    a: "Never. All calculators use deterministic math rules in your browser — zero AI models touch your numbers or files.",
  },
  {
    q: "Can anyone else see my Form 16 or Excel files?",
    a: "No. Form 16 PDFs, CSVs, ITD JSONs, and MSME purchase registers never upload to any server or leave your phone/laptop.",
  },
  {
    q: "Do you sell data or show ad trackers?",
    a: "No. Zero ad pixels, zero third-party analytics scripts, and zero external font CDNs.",
  },
  {
    q: "Do I need an account or password?",
    a: "No. Zero logins, zero OTPs, and zero stored PAN, Aadhaar, or bank-portal passwords.",
  },
  {
    q: "What browser security locks are active?",
    a: "Self-hosted fonts plus strict Content Security Policy headers restrict calculator connections strictly to this site ('self') and block framing/embedding.",
  },
  {
    q: "Where is data stored if email reminders are enabled?",
    a: "Right now /calendar uses zero-email .ics downloads. When optional email reminders are enabled, only your email address (or voluntary feedback note) is sent to our server via Vercel and configured mail/storage providers.",
  },
  {
    q: "How do I delete my saved items or email?",
    a: "Clear calculator inputs or /saved items anytime from your browser settings. Where email reminders are enabled, every email includes a 1-click unsubscribe link.",
  },
  {
    q: "What is your breach-response commitment (DPDP / CERT-In)?",
    a: "Calculator inputs cannot be breached from our servers because we never receive them. For optional reminder emails, incidents follow CERT-In (6-hour) and DPBI (72-hour) reporting readiness.",
  },
  {
    q: "How are changes or grievances handled?",
    a: "This page carries the latest review date whenever rules or providers change. Never enter PAN, Aadhaar, or bank numbers in any feedback or correction form.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-8">
      <div className="space-y-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <ShieldCheck className="w-4 h-4" />
          <span>Privacy &amp; Trust Sheet</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Your financial data never leaves your device.
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Built for Indian taxpayers, SMEs, and CAs ahead of India&apos;s DPDP Rules (May 13, 2027) — readable right here in 60 seconds, with no PDF download needed.
        </p>
        <p className="text-xs text-slate-500">Last reviewed: 20 Dec 2026</p>
      </div>

      {/* Quick 3-point promise */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: "Zero AI Training", desc: "Pure math rules only" },
          { label: "100% On-Device", desc: "No server file uploads" },
          { label: "Zero Trackers", desc: "No ads, pixels, or logins" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3"
          >
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>{item.label}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-800">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* 9-Item Plain-English Trust Checklist */}
      <section
        aria-label="9-item privacy and security checklist"
        className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 shadow-xs overflow-hidden"
      >
        {TRUST_CHECKLIST.map((row) => (
          <div key={row.q} className="flex items-start gap-3 p-4 sm:p-5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900">{row.q}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {row.a}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
        <strong>For CA / CMA firms reviewing vendor terms:</strong> This 9-point sheet covers zero training, use limits, viewer location, infrastructure providers, security controls, deletion rights, breach timelines, access controls, and notice of changes. To flag an issue, request a tool, or ask for removal of an optional report, use our{" "}
        <Link href="/support#grievance" className="font-semibold text-emerald-700 hover:underline">
          Feedback &amp; Grievance page
        </Link>{" "}
        (do not include personal ID numbers).
      </div>

      <div className="flex flex-wrap gap-4 text-xs font-semibold">
        <Link href="/ai-safety" className="text-emerald-700 hover:underline">
          AI Safety &amp; DPDP 2027 Checklist →
        </Link>
        <Link href="/terms" className="text-slate-600 hover:text-slate-900 underline">
          Terms of Use
        </Link>
        <Link href="/disclaimer" className="text-slate-600 hover:text-slate-900 underline">
          Disclaimer
        </Link>
        <Link href="/updates" className="text-slate-600 hover:text-slate-900 underline">
          Official Updates
        </Link>
      </div>
    </div>
  );
}
