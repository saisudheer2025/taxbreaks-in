"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Lock,
  Printer,
  ShieldCheck,
} from "lucide-react";

type ToolTab = "claude" | "chatgpt" | "policy";

interface ChecklistItem {
  id: string;
  label: string;
  where: string;
  why: string;
  policyOnly?: boolean;
}

const ACCESS_LEVELS = [
  {
    level: "Level 0",
    title: "Local files & text only",
    verdict: "Recommended start",
    verdictClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    desc: "AI only reads what you type or upload. Zero web search, zero connected apps, zero autonomous clicking.",
  },
  {
    level: "Level 1",
    title: "Read-only web & approved apps",
    verdict: "OK after Level 0",
    verdictClass: "bg-sky-100 text-sky-800 border-sky-200",
    desc: "Can look up public rules or read reviewed apps. Cannot send emails, edit records, or submit forms.",
  },
  {
    level: "Level 2",
    title: "Browser clicking & actions",
    verdict: "High risk",
    verdictClass: "bg-amber-100 text-amber-800 border-amber-200",
    desc: "Can click, type, and send inside websites. Hidden text in a malicious email or PDF can hijack actions.",
  },
  {
    level: "Level 3",
    title: "Whole computer control",
    verdict: "Avoid for client work",
    verdictClass: "bg-rose-100 text-rose-800 border-rose-200",
    desc: "Can access every folder and logged-in portal on your PC. Only test on a blank separate computer.",
  },
];

const CHECKLISTS: Record<ToolTab, ChecklistItem[]> = {
  claude: [
    {
      id: "cl-plan",
      label: "Use Claude Team or Enterprise — never free/personal accounts",
      where: "Billing / Account",
      why: "Business tiers commit not to train models on your chats (watch feedback submissions).",
    },
    {
      id: "cl-mfa",
      label: "Enforce 2-step login (MFA/SSO) via Google or Microsoft 365",
      where: "SSO / Identity provider",
      why: "An emailed login link alone is only one factor — not full MFA.",
    },
    {
      id: "cl-mobile",
      label: "Block mobile app & Apple Watch access",
      where: "Capabilities → Mobile app restriction",
      why: "Stops client documents from landing on unmanaged personal phones.",
    },
    {
      id: "cl-chrome",
      label: "Disable Chrome extension (Claude in Chrome)",
      where: "Claude in Chrome → Enable for team",
      why: "Prevents AI from acting inside your live logged-in GST/MCA/bank tabs.",
    },
    {
      id: "cl-code",
      label: "Turn off Claude Code (desktop/cloud) for non-tech staff",
      where: "Claude Code → Desktop & Cloud",
      why: "Stops automated commands from touching local files or folders.",
    },
    {
      id: "cl-extras",
      label: "Turn off Meetings, Science, Design & Academy extras",
      where: "Organization settings",
      why: "Reduces extra tools with separate storage or web-access defaults.",
    },
    {
      id: "cl-policy",
      label: "Ban personal Claude accounts, terminal tools & unapproved Office add-ins",
      where: "Written office policy",
      why: "No admin toggle blocks personal logins or laptop terminal usage.",
      policyOnly: true,
    },
  ],
  chatgpt: [
    {
      id: "gp-plan",
      label: "Use ChatGPT Business or Enterprise — never Free/Plus/Pro",
      where: "Workspace / Billing",
      why: "Consumer tiers may train on your prompts unless manually opted out.",
    },
    {
      id: "gp-mfa",
      label: "Enforce 2-step login (MFA/SSO) on every staff account",
      where: "Google / Microsoft SSO",
      why: "Stops stolen passwords from exposing full client chat history.",
    },
    {
      id: "gp-dots",
      label: "Disable 'dots' (always-on cloud agent)",
      where: "Workspace settings → Allow members to use dots",
      why: "Prevents background browsing and reading past chats without review.",
    },
    {
      id: "gp-agents",
      label: "Disable shared autonomous Agents",
      where: "Workspace settings → Enable agents",
      why: "Stops unsupervised scheduled tasks from acting on their own.",
    },
    {
      id: "gp-record",
      label: "Disable ChatGPT Record meeting notetaker",
      where: "Workspace settings → Allow ChatGPT record",
      why: "Avoids unnecessary audio storage & consent headaches.",
    },
    {
      id: "gp-level2",
      label: "Treat ChatGPT Business as Level 2 minimum",
      where: "Risk policy",
      why: "Web search and interactive Work mode cannot be fully locked off — use Claude Team if you need strict Level 0.",
      policyOnly: true,
    },
    {
      id: "gp-policy",
      label: "Ban mobile app, Scheduled Tasks & Apple Intelligence on client data",
      where: "Written office policy",
      why: "No workspace toggle can disable these on a Business plan.",
      policyOnly: true,
    },
  ],
  policy: [
    {
      id: "po-pii",
      label: "Never paste PAN, Aadhaar, bank account numbers, OTPs, or portal passwords",
      where: "Every chat & upload",
      why: "Always replace names/IDs with generic labels (e.g., 'Client A', 'Vendor 1') before asking.",
      policyOnly: true,
    },
    {
      id: "po-review",
      label: "Human partner review required for every final tax/audit output",
      where: "Before filing / sending",
      why: "AI can sound confident and still cite outdated sections or wrong slabs.",
      policyOnly: true,
    },
    {
      id: "po-notice",
      label: "Add a 1-line third-party/AI disclosure in engagement letters",
      where: "Client onboarding",
      why: "Builds trust and aligns with DPDP Act transparency expectations (May 13, 2027).",
      policyOnly: true,
    },
    {
      id: "po-30day",
      label: "Re-check AI workspace settings every 30 days",
      where: "Monthly admin reminder",
      why: "New AI features frequently launch switched ON by default.",
      policyOnly: true,
    },
    {
      id: "po-local",
      label: "Do NOT rely on weak tiny local models for untrusted PDFs/emails",
      where: "Security standard",
      why: "Smaller models are easier to fool with hidden malicious text; deterministic math + vetted business models are safer.",
      policyOnly: true,
    },
  ],
};

const VENDOR_CHECKS = [
  "Does the contract promise zero AI training (including feedback submissions)?",
  "Is client data strictly limited to providing the service?",
  "Who can view client data — and from which country?",
  "Is there a published list of sub-processors with change notice?",
  "Are encryption, real MFA/SSO, and audit logs turned on?",
  "Can you export all data and delete it cleanly when leaving?",
  "Is there a clear breach-notification timeline (CERT-In 6h / DPBI 72h readiness)?",
  "Can an admin switch off features per staff role?",
  "Do they notify you before changing privacy or pricing terms?",
];

export function AiSafetyClient() {
  const [tab, setTab] = useState<ToolTab>("claude");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const items = CHECKLISTS[tab];
  const doneCount = items.filter((i) => checked[i.id]).length;

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-8">
      {/* Quick India Alert Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
        <div className="flex items-center gap-2 font-medium">
          <Lock className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            Interactive checklist stays strictly in your browser. Zero login, zero uploads.
          </span>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100/60 cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* 4 AI Access Levels */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
          1. Pick the right access level first
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Most firms only need <strong>Level 0</strong> or <strong>Level 1</strong>. Higher levels multiply what a hidden malicious instruction inside a client PDF or email can do.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ACCESS_LEVELS.map((lv) => (
            <div
              key={lv.level}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {lv.level}
                </span>
                <span
                  className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${lv.verdictClass}`}
                >
                  {lv.verdict}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">{lv.title}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{lv.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 5-Minute Setup Checklist */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              2. 5-minute settings checklist
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Never run AI tools on default settings. Tick items as you lock them down.
            </p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 tabular-nums">
            {doneCount} / {items.length} checked
          </span>
        </div>

        <div
          role="tablist"
          aria-label="AI tool setup guide"
          className="no-print grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 max-w-md"
        >
          {[
            { id: "claude" as const, label: "Claude Team" },
            { id: "chatgpt" as const, label: "ChatGPT Biz" },
            { id: "policy" as const, label: "Office Policy" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? "bg-white text-emerald-800 shadow-xs ring-1 ring-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
          {items.map((item) => {
            const isDone = Boolean(checked[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggle(item.id)}
                className="w-full text-left flex items-start gap-3 p-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isDone ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.policyOnly && (
                      <span className="whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        Policy rule
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-emerald-700">
                    Where: {item.where}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.why}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {tab === "chatgpt" && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <p className="leading-relaxed">
              <strong>Important difference:</strong> Claude Team lets admins lock staff down to strict <strong>Level 0</strong> (local files only). ChatGPT Business cannot fully disable web browsing or its Work tab, so it starts at <strong>Level 2</strong>.
            </p>
          </div>
        )}
      </section>

      {/* 9-Point Vendor Check */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
          3. 9 questions before buying any AI or tax software
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {VENDOR_CHECKS.map((q, idx) => (
            <div
              key={q}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700 shadow-xs"
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800 tabular-nums">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{q}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Disclaimer & links */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
          <span>
            Educational guide aligned with India&apos;s DPDP Act, 2023 / Rules, 2025 (effective May 13, 2027) — not legal advice. Re-check vendor settings every 30 days.
          </span>
        </span>
        <div className="flex flex-wrap gap-3 font-semibold shrink-0">
          <Link href="/privacy" className="text-emerald-700 hover:underline">
            TaxBreaks Trust Sheet →
          </Link>
          <Link href="/skills" className="text-slate-700 hover:underline">
            AI Skills →
          </Link>
        </div>
      </div>
    </div>
  );
}
