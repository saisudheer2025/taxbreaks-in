import { describe, expect, it } from "vitest";
import { getBreakBySlug } from "./content";
import { resolveLegalDossierContext } from "./legal-context";

describe("resolveLegalDossierContext", () => {
  it("resolves Rule 279, allied laws, rulings, and tools for HRA", () => {
    const hra = getBreakBySlug("house-rent-allowance-hra");
    expect(hra).toBeDefined();
    const ctx = resolveLegalDossierContext(hra!);
    expect(ctx.fy2026Changes.join(" ")).toContain("Rule 279");
    expect(ctx.fy2026Changes.join(" ")).toContain("Bengaluru");
    expect(ctx.relatedLaws.length).toBeGreaterThanOrEqual(2);
    expect(ctx.judicialPrinciples.length).toBeGreaterThanOrEqual(1);
    expect(ctx.recommendedSkillSlug).toBe("taxcode-salary-hra-nps");
  });

  it("resolves startup/OPC changes and MSMED law context", () => {
    const startup = getBreakBySlug("startup-80iac-tax-holiday");
    expect(startup).toBeDefined();
    const ctx = resolveLegalDossierContext(startup!);
    expect(ctx.fy2026Changes.join(" ")).toContain("300");
    expect(ctx.relatedLaws.join(" ")).toContain("MSMED Act");
    expect(ctx.recommendedSkillSlug).toBe("taxcode-freelancer-opc-startup");
  });

  it("routes Sec 69 buybacks to Capital Gains and Sec 63 audit away from NRI Sec 6", () => {
    const buyback = getBreakBySlug("share-buyback-under-the-2026-capital-gains-rules");
    expect(buyback).toBeDefined();
    const buybackCtx = resolveLegalDossierContext(buyback!);
    expect(buybackCtx.recommendedSkillSlug).toBe("taxcode-capital-gains-rollovers");
    expect(buybackCtx.fy2026Changes.join(" ")).toContain("Section 69");

    const audit = getBreakBySlug("higher-audit-threshold-for-low-cash-businesses");
    expect(audit).toBeDefined();
    const auditCtx = resolveLegalDossierContext(audit!);
    expect(auditCtx.recommendedSkillSlug).not.toBe("taxcode-nri-rnor-dtaa");
  });

  it("never maps PPF (Public Provident Fund) to Layoff/EPF severance tool or skill", () => {
    const ppf = getBreakBySlug("ppf-public-provident-fund");
    expect(ppf).toBeDefined();
    const ctx = resolveLegalDossierContext(ppf!);
    expect(ctx.recommendedSkillSlug).not.toBe("taxcode-layoff-severance");
    expect(ctx.tools.some((t) => t.href === "/tools/layoff-gratuity")).toBe(false);
  });
});
