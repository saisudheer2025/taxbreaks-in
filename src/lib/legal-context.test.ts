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

  it("maps 80GG rent-without-HRA to rent tool, never 80G donations", () => {
    const gg = getBreakBySlug("rent-without-hra");
    expect(gg).toBeDefined();
    const ctx = resolveLegalDossierContext(gg!);
    expect(ctx.recommendedSkillSlug).toBe("taxcode-house-property-80gg");
    expect(ctx.tools.some((t) => t.href === "/tools/rent-80gg")).toBe(true);
    expect(ctx.tools.some((t) => t.href === "/tools/donations-80g")).toBe(false);
  });

  it("does not collide 1961 Act section numbers with 2025 Act checks", () => {
    const lowerTds = getBreakBySlug("apply-for-a-lower-or-nil-tax-withholding-certificate");
    expect(lowerTds).toBeDefined();
    expect(resolveLegalDossierContext(lowerTds!).recommendedSkillSlug).not.toBe(
      "taxcode-capital-gains-rollovers"
    );

    const specLoss = getBreakBySlug("carry-forward-speculation-losses");
    expect(specLoss).toBeDefined();
    expect(resolveLegalDossierContext(specLoss!).recommendedSkillSlug).not.toBe(
      "taxcode-capital-gains-rollovers"
    );

    const ownBizProp = getBreakBySlug("property-you-occupy-for-your-own-business");
    expect(ownBizProp).toBeDefined();
    expect(resolveLegalDossierContext(ownBizProp!).recommendedSkillSlug).not.toBe(
      "taxcode-house-property-80gg"
    );
  });

  it("keeps Form 15G/15H, professional tax, trade unions, and non-business breaks accurately routed", () => {
    const form15g = getBreakBySlug("nil-withholding-declaration-for-an-eligible-non-senior");
    expect(form15g).toBeDefined();
    expect(resolveLegalDossierContext(form15g!).recommendedSkillSlug).not.toBe(
      "taxcode-nri-rnor-dtaa"
    );

    const form15h = getBreakBySlug("nil-withholding-declaration-for-an-eligible-resident-senior");
    expect(form15h).toBeDefined();
    expect(resolveLegalDossierContext(form15h!).recommendedSkillSlug).not.toBe(
      "taxcode-nri-rnor-dtaa"
    );

    const profTax = getBreakBySlug("professional-tax");
    expect(profTax).toBeDefined();
    expect(resolveLegalDossierContext(profTax!).recommendedSkillSlug).not.toBe(
      "taxcode-layoff-severance"
    );

    const tradeUnion = getBreakBySlug("house-property-or-other-source-income-of-registered-trade-unions");
    expect(tradeUnion).toBeDefined();
    expect(resolveLegalDossierContext(tradeUnion!).recommendedSkillSlug).not.toBe(
      "taxcode-house-property-80gg"
    );

    const noBiz = getBreakBySlug("choose-the-old-regime-with-no-business-income");
    expect(noBiz).toBeDefined();
    expect(resolveLegalDossierContext(noBiz!).recommendedSkillSlug).not.toBe(
      "taxcode-freelancer-opc-startup"
    );

    const seniorNoBiz = getBreakBySlug("resident-seniors-without-business-income-and-advance-tax");
    expect(seniorNoBiz).toBeDefined();
    expect(resolveLegalDossierContext(seniorNoBiz!).recommendedSkillSlug).toBe(
      "taxcode-advance-tax-interest"
    );

    const mixedCar = getBreakBySlug("company-car-with-mixed-business-and-private-use");
    expect(mixedCar).toBeDefined();
    expect(resolveLegalDossierContext(mixedCar!).recommendedSkillSlug).not.toBe(
      "taxcode-freelancer-opc-startup"
    );

    const outsideNps = getBreakBySlug("notified-pension-fund-contribution-outside-personal-nps");
    expect(outsideNps).toBeDefined();
    expect(resolveLegalDossierContext(outsideNps!).recommendedSkillSlug).toBe(
      "taxcode-deductions-pools"
    );

    const nriWaiver = getBreakBySlug("nri-return-waiver-for-fully-withheld-investment-income");
    expect(nriWaiver).toBeDefined();
    expect(resolveLegalDossierContext(nriWaiver!).recommendedSkillSlug).toBe(
      "taxcode-nri-rnor-dtaa"
    );
  });
});
