import { describe, expect, it } from "vitest";
import { computeApplicability } from "./applicability";

describe("computeApplicability", () => {
  it("Table A regulated: ₹50Cr+ overall triggers cost audit", () => {
    const r = computeApplicability("TABLE_A_REG", 60, "2026-04-01");
    expect(r.cra1).toBe(true);
    expect(r.costAudit).toBe(true);
    expect(r.cra2).toBeDefined();
    expect(r.cra3).toBeDefined();
    expect(r.cra4).toBeDefined();
  });

  it("Table A regulated: ₹40Cr → CRA-1 yes, cost audit no (below ₹50Cr)", () => {
    const r = computeApplicability("TABLE_A_REG", 40, "2026-04-01");
    expect(r.cra1).toBe(true);
    expect(r.costAudit).toBe(false);
  });

  it("Table B non-regulated: ₹100Cr+ triggers cost audit", () => {
    const r = computeApplicability("TABLE_B_NONREG", 120, "2026-04-01");
    expect(r.cra1).toBe(true);
    expect(r.costAudit).toBe(true);
  });

  it("Table B non-regulated: ₹90Cr → CRA-1 yes, cost audit no (below ₹100Cr)", () => {
    const r = computeApplicability("TABLE_B_NONREG", 90, "2026-04-01");
    expect(r.cra1).toBe(true);
    expect(r.costAudit).toBe(false);
  });

  it("Sector NONE: no CRA-1, no cost audit", () => {
    const r = computeApplicability("NONE", 200, "2026-04-01");
    expect(r.cra1).toBe(false);
    expect(r.costAudit).toBe(false);
  });

  it("Below ₹35Cr: no CRA-1 even in covered sector", () => {
    const r = computeApplicability("TABLE_A_REG", 30, "2026-04-01");
    expect(r.cra1).toBe(false);
    expect(r.costAudit).toBe(false);
  });

  it("Deadlines computed from board meeting date", () => {
    const r = computeApplicability("TABLE_A_REG", 60, "2026-04-01");
    // FY starts 1 Apr 2026, BM on 1 Apr 2026
    // CRA-2: 180 days from FY start = 28 Sep 2026; 30 days from BM = 1 May 2026 → earlier is 1 May
    expect(r.cra2).toBe("2026-05-01");
    // CRA-3: 180 days from 31 Mar 2027 = 27 Sep 2027
    expect(r.cra3).toBe("2027-09-27");
    // CRA-4: 30 days from CRA-3 = 27 Oct 2027
    expect(r.cra4).toBe("2027-10-27");
  });

  it("No board meeting date: no deadlines", () => {
    const r = computeApplicability("TABLE_A_REG", 60);
    expect(r.cra2).toBeUndefined();
    expect(r.cra3).toBeUndefined();
    expect(r.cra4).toBeUndefined();
  });
});
