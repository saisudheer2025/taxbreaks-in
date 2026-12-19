import { describe, expect, it } from "vitest";
import { loadCalendarDeadlines } from "./content";
import {
  detectDeadlineExtension,
  detectUnparsedDeadlineExtension,
  ensureNextFyCalendarDeadlines,
} from "./calendar-sync";

describe("Calendar Rollover & Deadline Extension Detector", () => {
  it("does not add next-FY entries before March", () => {
    const existing = loadCalendarDeadlines();
    const res = ensureNextFyCalendarDeadlines(existing, "2026-12-16");
    expect(res.addedIds).toEqual([]);
    expect(res.deadlines.length).toBe(existing.length);
  });

  it("generates FY 2027-28 baseline deadlines once March 2027 arrives and avoids duplicates", () => {
    const existing = loadCalendarDeadlines();
    const first = ensureNextFyCalendarDeadlines(existing, "2027-03-01");
    expect(first.addedIds.length).toBeGreaterThanOrEqual(7);
    expect(first.deadlines.some((d) => d.date === "2027-06-15")).toBe(true);
    expect(first.deadlines.some((d) => d.date === "2028-03-31")).toBe(true);

    const second = ensureNextFyCalendarDeadlines(first.deadlines, "2027-03-15");
    expect(second.addedIds).toEqual([]);
    expect(second.deadlines.length).toBe(first.deadlines.length);
  });

  it("detects ITR and Tax Audit extension dates from official notices", () => {
    const itrExt = detectDeadlineExtension(
      "Circular No. 9/2027: Extension of due date for filing ITR for AY 2027-28 up to 15th September, 2027"
    );
    expect(itrExt).not.toBeNull();
    expect(itrExt?.detectedDateIso).toBe("2027-09-15");
    expect(itrExt?.targetHint).toBe("ITR filing deadline");

    const auditExt = detectDeadlineExtension(
      "CBDT extends due date for furnishing Tax Audit Report Form 3CD to 31.10.2027"
    );
    expect(auditExt).not.toBeNull();
    expect(auditExt?.detectedDateIso).toBe("2027-10-31");
    expect(auditExt?.targetHint).toBe("Tax Audit / Audit Report deadline");

    const unrelated = detectDeadlineExtension(
      "Corrigendum to Notification bearing G.S.R. 1011(E) dated 27.11.2026"
    );
    expect(unrelated).toBeNull();
  });

  it("flags extension notices whose new dates are hidden inside an unreadable PDF", () => {
    const circ7 = detectUnparsedDeadlineExtension(
      "Circular No. 7/2026 : Extension of timelines for filing of various reports of audit and Income Tax Returns (ITRs) for the Assessment Year 2026-27",
      "Official circular published on primary Government of India source."
    );
    expect(circ7).not.toBeNull();
    expect(circ7?.targetHint).toBe("Tax Audit / Audit Report deadline");

    // Notices that already contain an explicit date are handled by detectDeadlineExtension
    const withDate = detectUnparsedDeadlineExtension(
      "CBDT extends due date for ITR filing to 15 September 2027"
    );
    expect(withDate).toBeNull();
  });
});
