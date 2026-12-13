"use client";

import { useState } from "react";
import { Bell, CalendarPlus, CheckCircle2 } from "lucide-react";
import { readSavedSlugs } from "@/lib/storage";

export function ReminderSignupForm({
  emailConfigured = true,
}: {
  emailConfigured?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState(""); // Silent honeypot
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/v1/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          savedSlugs: readSavedSlugs(),
          website: companyWebsite,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to register email reminder right now.");
        return;
      }

      setStatus("success");
      setMessage(
        data.message ||
          "Check your inbox to confirm your advance-tax & ITR reminder subscription."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error while subscribing. Please try again.");
    }
  }

  if (!emailConfigured) {
    return (
      <div className="bg-white border border-[#e4dccf] rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            <Bell className="w-3.5 h-3.5" />
            <span>Zero-PII Calendar Alerts</span>
          </div>
          <p className="text-sm font-medium text-[#1c1917]">
            Add all FY 2026–27 advance tax &amp; ITR cutoffs straight to Apple, Google, or Outlook Calendar.
          </p>
          <p className="text-xs text-[#57534e] mt-0.5">
            Includes automatic 14-day and 3-day reminders with zero email collection.
          </p>
        </div>
        <a
          href="/tax-calendar-2026-27.ics"
          download="tax-calendar-2026-27.ics"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#1c1917] text-white hover:bg-[#332e2a] shrink-0 whitespace-nowrap"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Download .ics reminders</span>
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e4dccf] rounded-lg p-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
        <Bell className="w-3.5 h-3.5" />
        <span>Email Deadline Alerts</span>
      </div>
      <h2 className="font-serif-display text-xl font-medium text-[#1c1917]">
        Get reminded before advance-tax & March 31 cutoffs
      </h2>
      <p className="text-xs text-[#57534e] mt-1">
        We’ll remind you 14 days and 3 days before advance-tax and filing cutoffs. Confirm via a quick link sent to your inbox, and unsubscribe in one click anytime.
      </p>

      {status === "success" ? (
        <div className="mt-4 bg-[#f0fdf4] border border-[#bbf7d0] rounded-md p-3 text-xs text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-2">
          <input
            id="reminder-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Email address for tax deadline reminders"
            className="flex-1 px-3 py-2 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917]"
          />
          {/* Silent honeypot field */}
          <input
            id="reminder-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className="px-4 py-2 text-sm font-medium rounded-md bg-[#1c1917] text-white hover:bg-[#332e2a] disabled:opacity-60 cursor-pointer"
          >
            {status === "submitting" ? "Sending..." : "Email me reminders"}
          </button>
        </form>
      )}

      {status === "error" && (
        <p className="mt-2 text-xs text-[#a83226]" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
