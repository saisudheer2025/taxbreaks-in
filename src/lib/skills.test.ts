import { describe, expect, it } from "vitest";
import {
  compareCorporateTax115baa,
  compute80GWithLimit,
  computeAdvanceTaxSchedule,
  computeEquityCapitalGains,
  computeHraExemption,
  computeSec80GGDeduction,
  determineResidencyStatusSec6,
} from "@tax-engine/core";
import { loadTaxAgentSkills } from "./skills";
import { createZipArchive } from "./zip";

describe("loadTaxAgentSkills", () => {
  it("loads all 16 modular TaxBreaks.in domain skills conforming to agentskills spec", () => {
    const skills = loadTaxAgentSkills();
    expect(skills.length).toBe(16);

    const names = skills.map((s) => s.name);
    expect(names).toContain("taxcode-india");
    expect(names).toContain("taxcode-layoff-severance");
    expect(names).toContain("taxcode-freelancer-opc-startup");
    expect(names).toContain("taxcode-itr-reconciliation");
    expect(names).toContain("taxcode-pre-filing-review");
    expect(names).toContain("taxcode-regime-and-deductions-audit");

    for (const skill of skills) {
      expect(skill.name).toMatch(/^[a-z0-9-]+$/);
      expect(skill.name.length).toBeLessThanOrEqual(64);
      expect(skill.description.length).toBeGreaterThan(20);
      expect(skill.description.length).toBeLessThanOrEqual(1024);
      expect(skill.downloadPath).toBe(`/skills/${skill.name}.md`);
      expect(skill.zipPath).toBe(`/skills/${skill.name}.zip`);
      expect(skill.markdown.toLowerCase()).not.toContain("ca study mode");
      expect(skill.markdown.toLowerCase()).not.toContain("ca student");

      // Verify any inline JSON CLI hints match actual @tax-engine/core parameter schemas (no NaN)
      const jsonMatch = skill.cliHint.match(/--json '(\{[\s\S]*\})'/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[1]);
        if (skill.cliHint.includes(" company-200 ")) {
          const out = compareCorporateTax115baa(parsed);
          expect(Number.isFinite(out.tax115baaInr)).toBe(true);
        } else if (skill.cliHint.includes(" hra ")) {
          expect(computeHraExemption(parsed)).toBeGreaterThan(0);
        } else if (skill.cliHint.includes(" 80gg ")) {
          expect(computeSec80GGDeduction(parsed).deductibleInr).toBeGreaterThan(0);
        } else if (skill.cliHint.includes(" 80g ")) {
          expect(compute80GWithLimit(parsed).deductibleInr).toBeGreaterThan(0);
        } else if (skill.cliHint.includes(" capital-gains ")) {
          expect(computeEquityCapitalGains(parsed).totalCapitalGainsTaxInr).toBeGreaterThan(0);
        } else if (skill.cliHint.includes(" residency ")) {
          expect(["ROR", "RNOR", "NRI"]).toContain(determineResidencyStatusSec6(parsed).status);
        } else if (skill.cliHint.includes(" advance-tax ")) {
          expect(computeAdvanceTaxSchedule(parsed).netAdvanceTaxPayableInr).toBeGreaterThan(0);
        }
      }
    }

    // Verify valid PKZIP magic header for Claude skill bundle
    const master = skills.find((s) => s.name === "taxcode-india")!;
    const zipBytes = createZipArchive([
      { path: `${master.name}/SKILL.md`, content: master.markdown },
      ...master.companionFiles.map((f) => ({
        path: `${master.name}/${f.relativePath}`,
        content: f.content,
      })),
    ]);
    expect(zipBytes[0]).toBe(0x50); // 'P'
    expect(zipBytes[1]).toBe(0x4b); // 'K'
    expect(zipBytes.length).toBeGreaterThan(1000);
  });
});
