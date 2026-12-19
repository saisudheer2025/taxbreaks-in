"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, Lightbulb } from "lucide-react";

type RequestKind = "calculator" | "agent_skill" | "tax_break" | "other";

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
      className="no-print bg-white border border-[#e4dccf] rounded-lg p-5 sm:p-6"
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
        <Lightbulb className="w-3.5 h-3.5" />
        <span>Request a Tool, Skill, or Feature</span>
      </div>
      <h2 className="font-serif-display text-xl sm:text-2xl font-medium text-[#1c1917]">
        Missing a calculator, AI skill, or tax rule?
      </h2>
      <p className="text-xs sm:text-sm text-[#57534e] mt-1">
        Tell us what calculation, statutory workflow, or Agent Skill would save you time—submissions create a public triage item, so never include PAN, Aadhaar, or personal emails.
      </p>

      {!triageConfigured ? (
        <div className="mt-4 bg-[#faf7f2] border border-[#e4dccf] rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#57534e]">
          <p className="leading-relaxed">
            Suggest a missing FY 2026–27 tax provision, calculator, or Agent Skill.{" "}
            {githubRepo
              ? "Submissions open pre-filled in our public GitHub triage tracker."
              : "Online submissions are disabled on this deployment because no issue-tracker backend is configured."}
          </p>
          {githubRepo && (
            <a
              href={`https://github.com/${githubRepo}/issues/new?labels=community-request&title=${encodeURIComponent(
                `[${defaultKind}] Feature or calculator request`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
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
                <option value="calculator">Calculator / Tool</option>
                <option value="agent_skill">AI Agent Skill (SKILL.md)</option>
                <option value="tax_break">Tax Break / Statutory Rule</option>
                <option value="other">Other Feature</option>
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
