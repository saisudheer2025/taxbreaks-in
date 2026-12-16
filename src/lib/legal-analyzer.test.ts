import { describe, expect, it } from "vitest";
import { loadAllBreaks, loadCalendarDeadlines } from "./content";
import { analyzeOfficialNotice } from "./legal-analyzer";
import type { ExtendedOfficialUpdateItem } from "./live-types";

describe("Statutory Legal Analyzer & PDF Verification", () => {
  it("detects Notification 167/2026 Income-tax Amendment Rules cleanly without missing it", async () => {
    const breaks = loadAllBreaks();
    const deadlines = loadCalendarDeadlines();
    const notif167: ExtendedOfficialUpdateItem = {
      id: "gov-test-167",
      fingerprint: "test167000000000",
      category: "Notification",
      reference_no: "Notification No. 167/2026",
      published_date: "2026-12-15",
      title:
        "Notification No. 167/2026 [F. No.370142/38/2026-TPL] / G.S.R. 1064(E) : Income tax (Twelfth Amendment) Rules, 2026",
      summary: "Official notification published on primary Government of India source.",
      source_url: "https://www.incometaxindia.gov.in/test-167",
      impacted_slugs: [],
      requires_rule_review: false,
    };

    const result = await analyzeOfficialNotice(
      notif167,
      "In exercise of the powers conferred by section 255 read with Rule 279, the CBDT hereby makes the Income-tax (Twelfth Amendment) Rules, 2026 substituting allowances limits under Section 19.",
      breaks,
      deadlines
    );

    expect(result.requires_rule_review).toBe(true);
    expect(result.analysis_engine).toBe("deterministic-pdf");
    expect(result.extracted_rules).toContain("Rule 279");
    expect(result.verbatim_quote).toContain("Twelfth Amendment");
  });

  it("extracts high-confidence deadline extensions from CBDT Section 119/263 orders", async () => {
    const breaks = loadAllBreaks();
    const deadlines = loadCalendarDeadlines();
    const circularExt: ExtendedOfficialUpdateItem = {
      id: "gov-test-ext",
      fingerprint: "testext000000000",
      category: "Circular",
      reference_no: "Circular No. 9/2027",
      published_date: "2027-07-25",
      title:
        "Circular No. 9/2027: Extension of due date for furnishing Return of Income (ITR) for Tax Year 2026-27",
      summary: "Extension of ITR due date.",
      source_url: "https://www.incometaxindia.gov.in/test-ext",
      impacted_slugs: [],
      requires_rule_review: true,
    };

    const result = await analyzeOfficialNotice(
      circularExt,
      "In exercise of powers u/s 119, CBDT hereby extends the due date for filing Income Tax Return (ITR) for Tax Year 2026-27 from 31st July, 2027 to 15th September, 2027.",
      breaks,
      deadlines
    );

    expect(result.severity).toBe("deadline_extension");
    expect(result.deadline_change).not.toBeNull();
    expect(result.deadline_change?.target_deadline_id).toBe("itr-fy2627-salaried");
    expect(result.deadline_change?.new_date).toBe("2027-09-15");
    expect(result.deadline_change?.confidence).toBe("high");
  });
});
