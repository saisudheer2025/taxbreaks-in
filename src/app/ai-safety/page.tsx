import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AiSafetyClient } from "@/components/AiSafetyClient";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Safety & DPDP 2027 Setup Guide for Indian CA / CMA Firms & Taxpayers",
  description:
    "Plain-English, interactive 5-minute AI safety guide for India: 4 AI access levels, Claude Team vs. ChatGPT Business lockout checklists, DPDP May 2027 reminders, and 9-point vendor vetting.",
  path: "/ai-safety",
});

export default function AiSafetyPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="space-y-2.5 max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <ShieldCheck className="w-4 h-4" />
          <span>India AI Safety &amp; DPDP 2027</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Use AI safely on tax &amp; accounting work without risking client data.
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Interactive checklist tailored for Indian CA, CMA, CS firms, SMEs, and taxpayers ahead of India&apos;s DPDP Act rules (May 13, 2027). No PDF download required — tick off settings right here or print for your office.
        </p>
      </div>

      <AiSafetyClient />
    </div>
  );
}
