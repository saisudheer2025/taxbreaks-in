"use client";

import { useState } from "react";
import { Bell, ChevronDown, ChevronUp } from "lucide-react";
import { ReminderSignupForm } from "./ReminderSignupForm";

export function HeroReminderToggle({
  emailConfigured = true,
}: {
  emailConfigured?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="no-print mt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#c23b22] hover:underline underline-offset-4 cursor-pointer"
      >
        <Bell className="w-3.5 h-3.5" />
        <span>
          {emailConfigured
            ? "Remind me before statutory deadlines close"
            : "Add advance-tax & ITR deadlines to calendar (.ics)"}
        </span>
        {open ? (
          <ChevronUp className="w-3.5 h-3.5" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5" />
        )}
      </button>

      {open && (
        <div className="mt-3 max-w-xl">
          <ReminderSignupForm emailConfigured={emailConfigured} />
        </div>
      )}
    </div>
  );
}
