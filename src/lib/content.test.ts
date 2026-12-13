import { describe, expect, it } from "vitest";
import {
  formatBreakAsMarkdown,
  loadAllBreaks,
  loadCalendarDeadlines,
  loadCapGroups,
  loadOfficialUpdates,
  loadTaxMyths,
} from "./content";
import { generateIcsCalendar } from "./ics";

describe("Tax-Rules-as-Code YAML Content Integrity", () => {
  it("loads and validates >= 30 tax breaks with unique slugs and valid cap_group_ids", () => {
    const breaks = loadAllBreaks();
    const capGroups = loadCapGroups();
    const capIds = new Set(capGroups.map((g) => g.id));

    expect(breaks.length).toBeGreaterThanOrEqual(30);
    const slugs = new Set(breaks.map((b) => b.slug));
    expect(slugs.size).toBe(breaks.length);

    for (const item of breaks) {
      if (item.cap_group_id) {
        expect(capIds.has(item.cap_group_id)).toBe(true);
      }
      const md = formatBreakAsMarkdown(item);
      expect(md).toContain(item.title);
      expect(md).toContain(item.act_2025_section);
    }
  });

  it("loads tax myths and 2026-27 statutory calendar deadlines + valid ICS", () => {
    const myths = loadTaxMyths();
    const deadlines = loadCalendarDeadlines();
    expect(myths.length).toBeGreaterThanOrEqual(10);
    expect(deadlines.length).toBeGreaterThanOrEqual(8);

    const ics = generateIcsCalendar(deadlines);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VCALENDAR");

    const updates = loadOfficialUpdates();
    expect(updates.length).toBeGreaterThanOrEqual(4);
  });
});
