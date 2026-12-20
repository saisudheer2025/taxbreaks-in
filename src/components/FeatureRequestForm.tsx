"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, Lightbulb } from "lucide-react";

export type RequestKind =
  | "feedback"
  | "calculator"
  | "automation_support"
  | "agent_skill"
  | "tax_break"
  | "grievance"
  | "other";

export function FeatureRequestForm({
  defaultKind = "calculator",
  triageConfigured = true,
  githubRepo = null,
}: {
  defaultKind?: RequestKind;
  triageConfigured?: boolean;
  githubRepo?: string | null;
}) {
  const [kind, setKind] = useState<RequestKind>(defaultKind);
  const [title, setTitle] = useState("");
  const [useCase, setUseCase] = useState("");
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState(""); // Silent honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMsg("");
    try {
      const res = await fetch("/api/v1/feature-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          title: title.trim(),
          useCase: useCase.trim(),
          details: details.trim(),
          website,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMsg(data.error || "Unable to submit request right now.");
        return;
      }
      setStatus("sent");
      setMsg(data.message || "Thank you—your request was submitted!");
      setTitle("");
      setUseCase("");
      setDetails("");
    } catch {
      setStatus("error");
      setMsg("Network error submitting request. Please try again.");
    }
  }

  return (
    <section
      id="request-feature"
      className="no-print bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
        <Lightbulb className="w-3.5 h-3.5" />
        <span>Feedback, Tool Requests &amp; Support</span>
      </div>
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
        Need a calculator, bug fix, or automation help?
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 mt-1">
        Share feedback, request a new FY 2026–27 tool, report a wrong rule, or ask for automation support. Never include PAN, Aadhaar, bank account numbers, or passwords.
      </p>

      {!triageConfigured ? (
        <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <p className="leading-relaxed">
            Use one simple form for feedback, tool requests, bug reports, or automation support.{" "}
            {githubRepo
              ? "Click below to send your request via our public GitHub tracker (no private tax data)."
              : "Online submissions are paused right now — please check back soon."}
          </p>
          {githubRepo && (
            <a
              href={`https://github.com/${githubRepo}/issues/new?labels=community-request&title=${encodeURIComponent(
                `[${defaultKind}] Feedback / request`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
            >
              <span>Open request on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      ) : status === "sent" ? (
        <div className="mt-4 bg-[#f0fdf4] border border-[#bbf7d0] rounded-md p-3 text-xs text-[#166534] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="underline font-medium cursor-pointer shrink-0"
          >
            Submit another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label htmlFor="req-kind" className="block text-xs">
              <span className="block font-medium text-[#1c1917] mb-1">Request type</span>
              <select
                id="req-kind"
                name="kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as RequestKind)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917]"
              >
                <option value="feedback">Feedback / Suggestion</option>
                <option value="calculator">Calculator / Tool Request</option>
                <option value="automation_support">Automation / Workflow Support</option>
                <option value="tax_break">Bug / Wrong Rule</option>
                <option value="agent_skill">AI Agent Skill (SKILL.md)</option>
                <option value="grievance">Grievance / Data Removal</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label htmlFor="req-title" className="block text-xs sm:col-span-2">
              <span className="block font-medium text-[#1c1917] mb-1">
                Short title
              </span>
              <input
                id="req-title"
                name="title"
                type="text"
                required
                minLength={5}
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., RSU / Foreign ESOP Schedule FA + Form 44 (Rule 76) FTC calculator"
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917]"
              />
            </label>
          </div>

          <label htmlFor="req-usecase" className="block text-xs">
            <span className="block font-medium text-[#1c1917] mb-1">
              Who is it for? (optional)
            </span>
            <input
              id="req-usecase"
              name="useCase"
              type="text"
              maxLength={500}
              value={useCase}
              onChange={(e) => setUseCase(e.target.value)}
              placeholder="e.g., Salaried employees with US RSUs, freelancers, CAs"
              className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917]"
            />
          </label>

          <label htmlFor="req-details" className="block text-xs">
            <span className="block font-medium text-[#1c1917] mb-1">
              What should it calculate or include?
            </span>
            <textarea
              id="req-details"
              name="details"
              required
              minLength={15}
              maxLength={1500}
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the inputs, outputs, or Income-tax Act, 2025 sections you'd like covered..."
              className="w-full p-3 rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917]"
            />
          </label>

          {/* Silent honeypot */}
          <input
            id="req-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />

          {status === "error" && (
            <p className="text-xs text-[#a83226]" role="alert">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#1c1917] text-white hover:bg-[#332e2a] disabled:opacity-60 cursor-pointer"
          >
            {status === "sending" ? "Submitting..." : "Submit request"}
          </button>
        </form>
      )}
    </section>
  );
}
