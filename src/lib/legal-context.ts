import type { TaxBreak } from "@tax-engine/core";

export interface ProvisionToolLink {
  label: string;
  href: string;
  description: string;
}

export interface LegalDossierContext {
  simpleTakeaway: string;
  fy2026Changes: string[];
  relatedLaws: string[];
  judicialPrinciples: string[];
  circularGuidance: string[];
  tools: ProvisionToolLink[];
  recommendedSkillSlug: string;
  recommendedSkillTitle: string;
}

function normalizeSectionKey(item: TaxBreak): string {
  return `${item.slug} ${item.act_2025_section} ${item.act_1961_section ?? ""} ${item.topics.join(" ")}`.toLowerCase();
}

function hasExactSection(secText: string, sec: string): boolean {
  const escaped = sec.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\bsection(?:s)?\\s+${escaped}(?:\\s*\\(|[^0-9a-z]|$)`, "i").test(secText);
}

function hasWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

/**
 * Resolves authoritative allied laws, settled judicial doctrines, FY 2026-27 statutory deltas,
 * circular guidance, and matching calculators/AI skills for any TaxBreaks.in break page.
 */
export function resolveLegalDossierContext(item: TaxBreak): LegalDossierContext {
  const key = normalizeSectionKey(item);
  const sec2025 = item.act_2025_section.toLowerCase();

  // Deduplicate plain_english if it just repeats summary word-for-word
  const summaryTrim = item.summary.trim();
  const plainTrim = (item.plain_english ?? "").trim();
  const simpleTakeaway =
    plainTrim && plainTrim.toLowerCase() !== summaryTrim.toLowerCase()
      ? plainTrim.startsWith(summaryTrim)
        ? plainTrim.slice(summaryTrim.length).replace(/^[.\s—–-]+/, "").trim() || plainTrim
        : plainTrim
      : summaryTrim;

  const fy2026Changes: string[] = [];
  const relatedLaws: string[] = [];
  const judicialPrinciples: string[] = [];
  const circularGuidance: string[] = [];
  const tools: ProvisionToolLink[] = [];

  let recommendedSkillSlug = "taxcode-regime-comparator";
  let recommendedSkillTitle = "Old vs New Regime & Break-Even Skill";

  // 1. HRA / Salary / LTA / Standard Deduction
  if (
    key.includes("house-rent-allowance") ||
    key.includes("schedule iii, item 11") ||
    key.includes("10(13a)")
  ) {
    fy2026Changes.push(
      "Notified Income-tax Rules, 2026 (Rule 279, p. 244) doubles the 50% HRA metro list from 4 to 8 cities: Mumbai, Kolkata, Delhi, Chennai, Hyderabad, Pune, Ahmedabad, and Bengaluru (40% elsewhere).",
      "Available strictly in the Old Tax Regime (Sec 202(2)(a)(i)); payroll claim documentation follows Rule 205 (Form 12BB)."
    );
    relatedLaws.push(
      "Notified Income-tax Rules, 2026 — Rule 279 & Rule 205 (Payroll Rent Proof)",
      "State Rent Control / Transfer of Property Act, 1882 (valid tenancy & rent receipts)",
      "Registration Act, 1908 (executed leave-and-license agreement for high-value rentals)"
    );
    judicialPrinciples.push(
      "Settled ITAT / High Court rule: Paying genuine rent to parents is valid provided actual bank transfers occur and parents declare the rental income in their ITR; rent between spouses living together is routinely disallowed for lack of real tenancy.",
      "Actual occupation & expenditure test: Only months for which rent is paid while actually occupying non-owned residential property qualify."
    );
    circularGuidance.push(
      "CBDT TDS on Salaries guidance mandates collecting and reporting landlord PAN in Form 12BB / TDS statements whenever annual rent exceeds ₹1,00,000."
    );
    tools.push({
      label: "Calculate HRA Exemption (8 Metros)",
      href: "/tools/rent-80gg",
      description: "Test 50% Rule 279 metro vs 40% cap against Sec 134 (80GG).",
    });
    recommendedSkillSlug = "taxcode-salary-hra-nps";
    recommendedSkillTitle = "Salary, Rule 279 HRA & Employer NPS Skill";
  } else if (
    (key.includes("retrenchment") ||
      hasWord(key, "vrs") ||
      (key.includes("voluntary-retirement") &&
        !key.includes("amortise-qualifying-voluntary-retirement-payments")) ||
      (key.includes("gratuity") && !key.includes("approved-gratuity-fund")) ||
      key.includes("leave-encashment") ||
      (key.includes("provident-fund") &&
        !hasWord(key, "ppf") &&
        !key.includes("public-provident-fund")) ||
      key.includes("severance") ||
      hasExactSection(sec2025, "18") ||
      (sec2025.includes("section 19(1), table") && !key.includes("professional-tax"))) &&
    !key.includes("professional-tax")
  ) {
    fy2026Changes.push(
      "Consolidated salary deductions (standard deduction, gratuity, retrenchment, VRS, leave encashment) now sit cleanly in Section 19(1) Table (Income-tax Act, 2025), while layoff termination payouts remain taxable under Section 18(1)(a) unless exempt.",
      "Arrears / lump-sum termination relief under Section 157 uses Form No. 39 under Rule 73 of Income-tax Rules, 2026 (replacing legacy Form 10E).",
      "Salary TDS certificates issue in Form No. 130 (Rule 215) instead of legacy Form 16."
    );
    relatedLaws.push(
      "Industrial Disputes Act, 1947 — Section 25F(b) & 'workman' definition (controls Section 19 Sl. 10 retrenchment limit)",
      "Payment of Gratuity Act, 1972 — Section 4(2) & (3) (15/26 formula & notified ceiling)",
      "Employees' Provident Funds and Miscellaneous Provisions Act, 1952 (EPF closure/contraction transfer rules)"
    );
    judicialPrinciples.push(
      "Leave encashment ('superannuation or otherwise'): High Courts have settled that 'or otherwise' covers voluntary resignation and job separation, not solely age retirement—language retained verbatim in Sec 19(1) Sl. 14.",
      "EPF < 5 years involuntary layoff shield (Schedule XI Part A Para 8(1)(b)): Termination caused by business contraction, closure, ill-health, or events beyond employee control stays 100% tax-exempt.",
      "Notice-pay recovery split: Tribunal rulings conflict on whether notice-pay deducted at exit reduces gross salary; match employer-certified net salary on Form 130/16 before claiming."
    );
    circularGuidance.push(
      "CBDT Sec 10(10AA) non-government leave encashment enhancement notification keeps the ₹25,00,000 lifetime cap across employers."
    );
    tools.push({
      label: "Layoff Severance, Gratuity & EPF Calculator",
      href: "/tools/layoff-gratuity",
      description: "Split taxable severance vs ₹20L gratuity, ₹25L leave & retrenchment caps.",
    });
    recommendedSkillSlug = "taxcode-layoff-severance";
    recommendedSkillTitle = "Layoff, Severance, Gratuity & EPF Exit Skill";
  } else if (
    hasExactSection(sec2025, "124") ||
    key.includes("80ccd") ||
    (hasWord(key, "nps") && !key.includes("outside-personal-nps"))
  ) {
    fy2026Changes.push(
      "Employer NPS under Section 124(1)-(2) allows 14% of (Basic + DA) for ALL employers in New Regime (Section 202), whereas Old Regime retains 14% for Central/State Govt and 10% for private employers.",
      "Own Tier-I NPS deduction (Section 124(3) / 80CCD(1B) ₹50,000) applies strictly in Old Regime."
    );
    relatedLaws.push(
      "PFRDA Act, 2013 & NPS Trust Regulations (Tier-I vs Tier-II lock-in & exit annuity)",
      "IT Act 2025 Sec 17(1)(i) & Rule 16 (₹7,50,000 combined EPF + NPS + Superannuation annual cap)"
    );
    judicialPrinciples.push(
      "Non-overlapping pools: Sec 124(1) employer share and Sec 124(3) ₹50,000 personal NPS cannot double-count the same rupee inside the ₹1,50,000 Sec 123 (80C) ceiling.",
      "'Salary' includes Dearness Allowance only when terms of employment so provide; performance bonuses/HRA are excluded from the 10%/14% base."
    );
    circularGuidance.push(
      "Verify employer NPS contribution separately in Form 130 / Form 16 Part B Chapter VI-A & Schedule S so 14% New Regime relief isn't capped accidentally at 10%."
    );
    tools.push({
      label: "Test 14% Employer NPS in New Regime",
      href: "/compare#salary-inputs",
      description: "Compare 14% New Regime NPS vs 10% Old Regime + ₹50k Sec 124(3).",
    });
    recommendedSkillSlug = "taxcode-salary-hra-nps";
    recommendedSkillTitle = "Salary, Rule 279 HRA & Employer NPS Skill";
  } else if (
    hasExactSection(sec2025, "123") ||
    hasWord(key, "80c") ||
    hasExactSection(sec2025, "126") ||
    hasWord(key, "80d") ||
    hasExactSection(sec2025, "153") ||
    key.includes("80tt") ||
    hasWord(key, "80e") ||
    hasWord(key, "80g") ||
    key.includes("80gga") ||
    key.includes("80ggb") ||
    key.includes("80ggc") ||
    hasExactSection(sec2025, "133") ||
    hasExactSection(sec2025, "135") ||
    hasExactSection(sec2025, "136") ||
    hasExactSection(sec2025, "137") ||
    key.includes("outside-personal-nps")
  ) {
    fy2026Changes.push(
      "All Chapter VI-A / Chapter VIII investment, health, and bank interest pools are mapped under Chapter VIII (Sections 123, 124, 125, 126, 133, 134, 153) — Old Regime only except employer NPS (124(1)-(2)) and Govt Agniveer (125(2)).",
      "Rule 215 Form 130 / AIS Form 168 pre-fill Chapter VIII claims for 143(1) matching."
    );
    relatedLaws.push(
      "IRDAI Health Insurance Regulations (qualifying medical/mediclaim policies under Sec 126)",
      "PPF Act / National Savings Certificates / Sukanya Samriddhi Account Scheme Rules",
      "Banking Regulation Act, 1949 & Post Office Savings Bank Rules (eligible banks u/s 153)"
    );
    judicialPrinciples.push(
      "Strict non-cash compliance: Insurance premiums and uninsured senior medical bills under Sec 126 must be paid by banking/electronic modes (only ₹5,000 preventive check-up permits cash, inside pool limits).",
      "Donee receipt rule (80G / Sec 133): Cash donations above ₹2,000 are disallowed by statute; Form 10BE certificate must match AIS."
    );
    circularGuidance.push(
      "Check shared-cap overlap warnings in the Saved List tool before buying additional Sec 123 policies if EPF employee share already fills ₹1,50,000."
    );
    if (hasWord(key, "80g") || hasExactSection(sec2025, "133")) {
      tools.push({
        label: "80G Donation Deduction Calculator",
        href: "/tools/donations-80g",
        description: "Compute 10% AGTI cap, ₹2,000 cash ban & 100%/50% tiers u/s 133.",
      });
    }
    tools.push({
      label: "Check Shared Cap Overlaps",
      href: "/saved",
      description: "Save this break to automatically check Sec 123 / 124 / 126 ceiling conflicts.",
    });
    recommendedSkillSlug = "taxcode-deductions-pools";
    recommendedSkillTitle = "Deductions Pools & Anti-Double-Counting Skill";
  } else if (
    hasExactSection(sec2025, "21") ||
    hasExactSection(sec2025, "22") ||
    key.includes("24(b)") ||
    (key.includes("house-property") && !key.includes("trade-unions")) ||
    hasExactSection(sec2025, "134") ||
    hasWord(key, "80gg")
  ) {
    fy2026Changes.push(
      "Finance Act, 2026 Section 38 amended Section 22(2) so both current-year interest (s.22(1)(b)) and 5-instalment pre-construction interest (s.22(1)(c)) share the single ₹2,00,000 self-occupied cap.",
      "Under Section 21(7), up to TWO self-occupied homes carry Nil annual value; under New Regime (s.202(3)), disallowed cross-head house property loss is forfeited rather than carried forward."
    );
    relatedLaws.push(
      "Transfer of Property Act, 1882 — Section 53A (part-performance deemed ownership under Sec 25)",
      "Municipal Corporation Property Tax Bye-laws (taxes deducted only on actual payment basis u/s 21(3))",
      "Notified Income-tax Rules, 2026 — Rule 21 (unrealised rent exclusion)"
    );
    judicialPrinciples.push(
      "Co-ownership rule (Sec 24): Joint borrowers owning definite shares each get an independent ₹2,00,000 self-occupied interest cap if both service the loan.",
      "Refinance continuity (Sec 22(4)(b)): Interest on a subsequent balance-transfer loan taken strictly to repay an earlier housing loan retains original interest deductibility."
    );
    circularGuidance.push(
      "Collect annual lender Interest & Principal Certificate before 31 March; complete construction within 5 years from borrowing year-end to preserve the ₹2,00,000 cap instead of dropping to ₹30,000."
    );
    const is80gg = hasExactSection(sec2025, "134") || hasWord(key, "80gg");
    tools.push({
      label: is80gg ? "Calculate Sec 134 (80GG) Non-HRA Rent" : "Estimate Home Loan Interest Impact",
      href: is80gg ? "/tools/rent-80gg" : "/compare#cmp-24b",
      description: is80gg
        ? "Compute least of rent minus 10% income, 25% total income, or ₹5,000/mo."
        : "Compare Old Regime housing loss offset vs New Regime slabs.",
    });
    recommendedSkillSlug = "taxcode-house-property-80gg";
    recommendedSkillTitle = "House Property (Sec 22) & Non-HRA Rent (80GG) Skill";
  } else if (
    hasExactSection(sec2025, "196") ||
    hasExactSection(sec2025, "197") ||
    hasExactSection(sec2025, "198") ||
    hasExactSection(sec2025, "69") ||
    sec2025.includes("section 70(1)(x)") ||
    hasExactSection(sec2025, "73") ||
    hasExactSection(sec2025, "82") ||
    hasExactSection(sec2025, "85") ||
    hasExactSection(sec2025, "86") ||
    key.includes("111a") ||
    key.includes("112a") ||
    key.includes("capital-gain") ||
    hasWord(key, "ltcg") ||
    hasWord(key, "stcg") ||
    key.includes("buyback") ||
    hasWord(key, "sgb")
  ) {
    fy2026Changes.push(
      "Finance Act, 2026 Section 42 substituted Section 69: Company share buybacks revert to Capital Gains, with an extra surtax for promoters (>10% holders: +10% STCG / +17.5% LTCG for non-corporate promoters).",
      "Finance Act, 2026 Section 43 tightened Section 70(1)(x): Sovereign Gold Bond maturity exemption applies ONLY if held by an individual from original issue till maturity.",
      "Rule 164 allows ITR-1 and ITR-4 filers up to ₹1,25,000 of Sec 198 equity LTCG (with no brought-forward losses)."
    );
    relatedLaws.push(
      "SEBI (Buy-Back of Securities) Regulations, 2018 & Companies Act, 2013 Sec 68",
      "RBI Sovereign Gold Bond Scheme, 2015 & Subsequent Notifications",
      "Capital Gains Accounts Scheme (CGAS), 1988 (deposit unutilised Sec 82/86 sums before s.263(1) due date)"
    );
    judicialPrinciples.push(
      "Section 156 (87A) rebate vs Special Rates: Residents get unexhausted basic-exemption absorption against s.196/197/198 gains, but statutory rebate does NOT cancel Sec 198 equity LTCG or Sec 196 STCG tax.",
      "Surcharge ceiling: Finance Act 2026 caps surcharge attributable to s.196/197/198 capital gains & dividends at 15% even when total income exceeds ₹2 Cr / ₹5 Cr."
    );
    circularGuidance.push(
      "Match Broker Tax P&L scrip-wise statement against AIS Form 168 securities reporting; carry forward capital losses only via a timely original return filed on or before the s.263(1) deadline."
    );
    tools.push({
      label: "Calculate Equity STCG / LTCG & Loss Offset",
      href: "/tools/capital-loss",
      description: "Test ₹1.25L LTCG exemption, 20% STCG, and 8-year loss carry-forward.",
    });
    recommendedSkillSlug = "taxcode-capital-gains-rollovers";
    recommendedSkillTitle = "Capital Gains (Sec 196–198) & Rollovers Skill";
  } else if (
    hasExactSection(sec2025, "6") ||
    hasWord(key, "nri") ||
    hasWord(key, "nris") ||
    key.includes("non-resident") ||
    hasWord(key, "rnor") ||
    key.includes("foreign") ||
    hasWord(key, "dtaa") ||
    hasExactSection(sec2025, "159") ||
    hasExactSection(sec2025, "160") ||
    (hasExactSection(sec2025, "393") &&
      !key.includes("form 15g") &&
      !key.includes("form 15h") &&
      !key.includes("393(6)(a)") &&
      !key.includes("393(1)"))
  ) {
    fy2026Changes.push(
      "Income-tax Rules, 2026 Rules 75 & 76 replace Form 10F/67 with Form 41 (non-resident treaty particulars, amended 4 Dec 2026 via Notification 161/2026) and Form 44 (resident Foreign Tax Credit within 12 months of year-end).",
      "Section 6 preserves 120-day / ₹15L RNOR rule for visiting Indian citizens/PIOs and deemed residency for stateless citizens earning >₹15L in India."
    );
    relatedLaws.push(
      "FEMA, 1999 (NRE / NRO / FCNR account classification vs Income-tax Act residency rules)",
      "Black Money (Undisclosed Foreign Income and Assets) Act, 2015 (Schedule FA disclosure duty for RORs)",
      "OECD / UN Model Tax Conventions & India bilateral DTAAs (tie-breaker & permanent establishment rules)"
    );
    judicialPrinciples.push(
      "Treaty override doctrine (Supreme Court settled principle u/s 90 / Sec 159): Taxpayer may apply whichever is more beneficial—domestic Income-tax Act provisions or applicable DTAA rates—backed by a valid TRC.",
      "Form 44 / Form 67 directory filing principle: High Courts have consistently held delayed FTC form submission is procedural where substantiation exists, though timely filing before s.263 processing avoids automated 143(1) disallowances."
    );
    circularGuidance.push(
      "Notification No. 161/2026 (4 Dec 2026) substituted Rule 75 and updated non-resident DTAA Form 41 annexures."
    );
    tools.push({
      label: "Check ROR / RNOR / NRI Residency (Sec 6)",
      href: "/tools/residency",
      description: "Run 182 / 120-day & RNOR lookback test locally.",
    });
    recommendedSkillSlug = "taxcode-nri-rnor-dtaa";
    recommendedSkillTitle = "NRI, RNOR Residency (Sec 6) & Form 44 FTC Skill";
  } else if (
    (hasExactSection(sec2025, "58") ||
      key.includes("44ad") ||
      key.includes("44ada") ||
      hasExactSection(sec2025, "35") ||
      key.includes("40(b)") ||
      hasExactSection(sec2025, "37") ||
      key.includes("43b(h)") ||
      hasExactSection(sec2025, "140") ||
      key.includes("80-iac") ||
      hasExactSection(sec2025, "200") ||
      key.includes("115baa") ||
      key.includes("startup") ||
      hasWord(key, "msme") ||
      hasWord(key, "llp") ||
      key.includes("approved-gratuity-fund") ||
      key.includes("amortise-qualifying-voluntary-retirement-payments") ||
      hasWord(key, "business")) &&
    !key.includes("no-business-income") &&
    !key.includes("without-business-income") &&
    !key.includes("non-business-income") &&
    !key.includes("mixed-business-and-private-use")
  ) {
    fy2026Changes.push(
      "Finance Act, 2026 Section 46 raised DPIIT Eligible Start-up (Sec 140 / 80-IAC) turnover cap from ₹100 Cr to ₹300 Cr for entities incorporated before 1 Apr 2030.",
      "Finance Act, 2026 Section 96 substituted Section 428(c), introducing fixed late Tax Audit report fees (₹75,000 up to 1 month delay; ₹1,50,000 beyond 1 month).",
      "Rule 136 moved domestic company (Sec 200) and business New Regime elections directly into the s.263(1) return (replacing separate Form 10-IC/10-IEA in TY 2026–27)."
    );
    relatedLaws.push(
      "MSMED Act, 2006 — Section 15 (15-day / 45-day buyer payment mandate behind Sec 37(2)(g))",
      "Companies Act, 2013 — Section 2(62) (OPC) & Section 68 (Share Buybacks u/s 69)",
      "Limited Liability Partnership Act, 2008 (LLP remuneration deed authorization u/s 35(e))",
      "DPIIT Startup India Gazette Notifications (IMB recognition for Sec 140 & ESOP deferral u/s 392(3))"
    );
    judicialPrinciples.push(
      "Section 37(1) / business expediency doctrine: Supreme Court settled that revenue expenditure incurred wholly and exclusively out of commercial expediency cannot be disallowed merely because the AO questions business wisdom.",
      "Sec 58(7) 5-year lock-out strictness: Once an eligible business exits Sec 58 (44AD) early inside a 5-year block, audit u/s 63 applies if total income exceeds basic exemption.",
      "MSME Udyam verification: Disallowance u/s 37(2)(g) tracks Micro & Small manufacturers/service providers (verify supplier Udyam category on invoices)."
    );
    circularGuidance.push(
      "Presumptive professionals (IT, technical consulting, legal, medical u/s 62(4)) enjoy an extended 31 Aug 2027 non-audit ITR-4/ITR-3 due date and single 15 March advance-tax instalment under Sec 408(2) / 425(3)."
    );
    tools.push({
      label: "Run OPC / Startup / MSME / LLP Calculators",
      href: "/tools/business",
      description: "Compare LLP Sec 35(e), MSME 43B(h), and Domestic Company 22%.",
    });
    recommendedSkillSlug = "taxcode-freelancer-opc-startup";
    recommendedSkillTitle = "Freelancer, MSME, OPC, Pvt Ltd & DPIIT Startup Skill";
  } else if (
    key.includes("advance-tax") ||
    hasExactSection(sec2025, "403") ||
    hasExactSection(sec2025, "404") ||
    hasExactSection(sec2025, "408") ||
    hasExactSection(sec2025, "423") ||
    hasExactSection(sec2025, "424") ||
    hasExactSection(sec2025, "425") ||
    hasExactSection(sec2025, "428") ||
    hasExactSection(sec2025, "263") ||
    hasWord(key, "return") ||
    key.includes("itr-")
  ) {
    fy2026Changes.push(
      "Finance Act, 2026 Section 66 updated Section 263(1) due dates: 31 July (salaried), 31 August (non-audit business/firm partners), 31 October (audit/company/OPC), 30 November (TP s.172).",
      "Revised returns extend to 12 months post-year-end (with Sec 428(b) fee beyond 9 months), and late Sec 63 tax audits carry fixed ₹75k / ₹1.5L fees (Sec 428(c))."
    );
    relatedLaws.push(
      "Notified Income-tax Rules, 2026 — Rule 164 (ITR-1 to ITR-7 eligibility) & Rule 166 (defective return triggers)",
      "Reserve Bank of India Agency Bank / TIN-NSDL e-Pay Tax Challan 280 protocol (Minor Head 100 vs 300)"
    );
    judicialPrinciples.push(
      "Section 403(3) senior exemption strictly requires zero business/profession income; receiving even small consulting fees voids senior advance-tax exemption.",
      "Pay by 31 March rule: Any self-initiated payment credited before 31 March of the tax year counts as advance tax for stopping Sec 424 (234B) monthly interest."
    );
    circularGuidance.push(
      "Match Form 26AS & AIS (Form 168) credits before submitting to prevent automated Sec 143(1) intimation demands or Sec 263(7) defective notices."
    );
    tools.push({
      label: "Split Advance Tax + Check Interest",
      href: "/tools/advance-tax",
      description: "Calculate 15/45/75/100% quarterly dues & check 234A/B/C/F.",
    });
    recommendedSkillSlug = "taxcode-advance-tax-interest";
    recommendedSkillTitle = "Advance Tax (Sec 403–408) & Late Fees Skill";
  } else {
    fy2026Changes.push(
      "Mapped into Tax Year 2026–27 under the enacted Income-tax Act, 2025 (effective 1 April 2026) and Finance Act, 2026, replacing legacy 'Assessment Year' terminology.",
      "Supported filings reconcile against Rule 215 TDS statements (Forms 130–133) and Rule 245 AIS (Form 168)."
    );
    relatedLaws.push(
      "Notified Income-tax Rules, 2026 (procedure, prescribed forms & monetary limits)",
      "General Clauses Act, 1897 & IT Act 2025 Sec 536(2) transitional savings clauses"
    );
    judicialPrinciples.push(
      "Strict construction of exemptions vs beneficial reading of procedural machinery: Courts construe eligibility threshold conditions strictly while reading filing-form mechanics beneficially once substantive proof exists.",
      "Substance & documentary trail: Maintain bank statements, agreements, and AIS tie-outs so every rupee claimed reconciles cleanly."
    );
    circularGuidance.push(
      "Verify any new CBDT circulars or notifications affecting this section on TaxBreaks.in /updates."
    );
    tools.push({
      label: "Compare Old vs New Regime Impact",
      href: "/compare",
      description: "Test how this provision alters your overall FY 2026–27 tax payable.",
    });
    recommendedSkillSlug = "taxcode-india";
    recommendedSkillTitle = "Master TaxBreaks.in Tax & ITR Copilot Skill";
  }

  // Ensure standard complementary tools always sit cleanly in "All Tools"
  tools.push(
    {
      label: "1961 ↔ 2025 Act Crosswalk",
      href: "/crosswalk",
      description: `Trace ${item.act_1961_section || "prior rules"} to ${item.act_2025_section}.`,
    },
    {
      label: "FY 2026–27 Statutory Deadlines",
      href: "/calendar",
      description: "View advance-tax, investment, audit, and ITR cutoffs (.ics).",
    }
  );

  return {
    simpleTakeaway,
    fy2026Changes,
    relatedLaws,
    judicialPrinciples,
    circularGuidance,
    tools,
    recommendedSkillSlug,
    recommendedSkillTitle,
  };
}
