import { describe, expect, it } from "vitest";
import {
  mapLine,
  mapLines,
  buildRuleMap,
  getCRA1Label,
} from "./tb-mapping";

describe("tb-mapping", () => {
  const ruleMap = buildRuleMap([
    {
      ledger_pattern: "Raw Material Purchases",
      target_cra1_head: "CRA1_MATERIAL",
      allocation_driver: null,
    },
    {
      ledger_pattern: "Factory Power & Fuel",
      target_cra1_head: "CRA1_UTILITIES",
      allocation_driver: null,
    },
  ]);

  it("Tier 1: exact rule match maps to CRA-1 head with high confidence", () => {
    const m = mapLine("Raw Material Purchases", ruleMap);
    expect(m.mapped_cra1_head).toBe("CRA1_MATERIAL");
    expect(m.tier).toBe(1);
    expect(m.mapping_confidence).toBe(0.95);
  });

  it("Tier 2: keyword heuristic maps materials to CRA1_MATERIAL", () => {
    const m = mapLine("Steel Material Purchases", ruleMap);
    expect(m.mapped_cra1_head).toBe("CRA1_MATERIAL");
    expect(m.tier).toBe(2);
    expect(m.mapping_confidence).toBe(0.70);
  });

  it("Tier 2: keyword heuristic maps salaries to CRA1_EMPLOYEE", () => {
    const m = mapLine("Staff Salaries", ruleMap);
    expect(m.mapped_cra1_head).toBe("CRA1_EMPLOYEE");
    expect(m.tier).toBe(2);
  });

  it("Tier 2: keyword heuristic maps electricity to CRA1_UTILITIES", () => {
    const m = mapLine("Electricity Charges", ruleMap);
    expect(m.mapped_cra1_head).toBe("CRA1_UTILITIES");
    expect(m.tier).toBe(2);
  });

  it("Tier 2: keyword heuristic maps admin overheads to CRA1_OVERHEAD", () => {
    const m = mapLine("Office Rent", ruleMap);
    expect(m.mapped_cra1_head).toBe("CRA1_OVERHEAD");
    expect(m.tier).toBe(2);
  });

  it("Tier 2: keyword heuristic maps interest to NON_COST_ITEM", () => {
    const m = mapLine("Bank Interest Paid", ruleMap);
    expect(m.mapped_cra1_head).toBe("NON_COST_ITEM");
    expect(m.tier).toBe(2);
  });

  it("Tier 3: unmapped ledger returns null head with no confidence", () => {
    const m = mapLine("Miscellaneous XYZ Ledger", ruleMap);
    expect(m.mapped_cra1_head).toBeNull();
    expect(m.tier).toBe(3);
    expect(m.mapping_confidence).toBeNull();
  });

  it("mapLines maps all ledgers and preserves order", () => {
    const ms = mapLines(
      ["Raw Material Purchases", "Staff Salaries", "Unknown Ledger"],
      ruleMap,
    );
    expect(ms).toHaveLength(3);
    expect(ms[0].tier).toBe(1);
    expect(ms[1].tier).toBe(2);
    expect(ms[2].tier).toBe(3);
  });

  it("getCRA1Label returns label for head and Unmapped for null", () => {
    expect(getCRA1Label("CRA1_MATERIAL")).toBe("Raw Materials & Consumables");
    expect(getCRA1Label(null)).toBe("Unmapped");
  });
});
