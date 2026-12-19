import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Sources, Scope & Plain-English Tax Glossary",
  description:
    "Primary Government of India sources, entity scope, regime label definitions, and plain-English Indian tax glossary for Tax Year 2026–27.",
  path: "/sources",
});

const OFFICIAL_SOURCES = [
  {
    name: "Income-tax Act, 2025 (Act No. 30 of 2025)",
    detail: "Primary statute governing Tax Year 2026–27 · Gazette of India (572 pp.)",
    url: "https://egazette.gov.in/WriteReadData/2025/265620.pdf",
  },
  {
    name: "Finance Act, 2026",
    detail: "FY 2026–27 slab schedules, surcharge marginal relief, Sec 69 buybacks & Sec 263(1) due dates · Gazette of India",
    url: "https://egazette.gov.in/WriteReadData/2026/271439.pdf",
  },
  {
    name: "Taxation and Other Laws (Amendment) Act, 2026",
    detail: "Schedule I fund rules & statutory consequential amendments · Gazette of India",
    url: "https://egazette.gov.in/WriteReadData/2026/275521.pdf",
  },
  {
    name: "Notified Income-tax Rules, 2026",
    detail: "Perquisites (Rule 15), Allowances (Rule 280), Foreign Tax Credit (Rule 76), Regime elections (Rule 136) · CBDT",
    url: "https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-03/En-Notified-IT-Rules-2026-20-03-2026.pdf",
  },
  {
    name: "CBDT Eleventh Amendment Rules (December 2026)",
    detail: "Updated treaty documentation & DTAA compliance rules · Gazette of India",
    url: "https://egazette.gov.in/WriteReadData/2026/278426.pdf#page=8",
  },
  {
    name: "Union Budget 2026–27 Explanatory Memorandum",
    detail: "Clause-by-clause official policy rationale & commencement dates · Ministry of Finance",
    url: "https://www.indiabudget.gov.in/doc/memo.pdf",
  },
  {
    name: "Income Tax Department · 2025 Act Transition FAQs",
    detail: "Official e-Filing help guide on moving from the 1961 Act to Tax Year 2026–27",
    url: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act-faq",
  },
  {
    name: "Income Tax India e-Filing Portal",
    detail: "Official portal for ITR forms, AIS/TIS, Form 26AS, and online utilities",
    url: "https://www.incometax.gov.in/iec/foportal/",
  },
];

const GLOSSARY = [
  {
    term: "Tax Year vs. Assessment Year (AY)",
    meaning:
      "Under the old 1961 Act, income earned in FY 2025–26 was taxed in AY 2026–27. From 1 April 2026, the Income-tax Act, 2025 replaces both with one unified 'Tax Year' (2026–27 means 1 Apr 2026 to 31 Mar 2027).",
  },
  {
    term: "AIS, TIS & Form 26AS",
    meaning:
      "Your Annual Information Statement (AIS) and Taxpayer Information Summary (TIS) list bank interest, dividends, salary, rent, and stock trades reported by institutions. Form 26AS tracks TDS/TCS credits. Always match your ITR to AIS/26AS before submitting.",
  },
  {
    term: "Deduction vs. Exemption vs. Rebate",
    meaning:
      "An exemption removes specific income (like HRA or PPF interest) from tax calculation upfront. A deduction (like 80C or 80D) lowers your taxable income after gross total income. A rebate (Sec 156 / 87A) directly subtracts rupees from your final computed income tax.",
  },
  {
    term: "Marginal Relief (Sec 156 & Surcharge)",
    meaning:
      "Prevents a tiny rupee increase over ₹12,00,000 (or over ₹50L / ₹1Cr / ₹2Cr / ₹5Cr surcharge tiers) from jumping your tax by more than the extra rupee earned.",
  },
  {
    term: "Special Rate vs. Slab Rate Income",
    meaning:
      "Salary, interest, and business income follow your progressive slab brackets (0%–30%). Listed equity STCG (20% u/s 196) and LTCG (12.5% u/s 198) carry fixed special rates and cannot be wiped out by Sec 156 rebates in the New Regime.",
  },
  {
    term: "MAT vs. AMT Credits (Sec 206)",
    meaning:
      "Minimum Alternate Tax (for regular-regime companies) and Alternate Minimum Tax (for non-corporate firms claiming profit-linked deductions) ensure a baseline minimum tax. Excess paid carries forward up to 15 years unless waived (e.g., 115BAA).",
  },
];

export default function SourcesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
          Methodology, Citations & Glossary
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Sources, scope & plain-English guide
        </h1>
      </div>

      <div className="bg-white border border-[#e3ddd3] rounded-lg p-6 space-y-4 text-sm text-[#141413] leading-relaxed">
        <p>
          <strong>Scope & Entity Coverage:</strong> Covers central Indian income-tax reliefs for{" "}
          <strong>Tax Year 2026–27 (1 April 2026 – 31 March 2027)</strong> across salaried individuals, pensioners, HUFs, freelancers/sole proprietors, Udyam MSMEs, LLPs, partnership firms, domestic companies, DPIIT startups, NRIs/RNORs, and Registered Non-Profit Organisations (RNPOs). Excludes GST, customs, and state stamp duties/professional tax levies.
        </p>
        <p>
          <strong>Direct Primary Citations:</strong> Every break entry links directly to the relevant section or Schedule page in the{" "}
          <em>Income-tax Act, 2025</em>, <em>Finance Act, 2026</em>, <em>Notified Income-tax Rules, 2026</em>, or official e-Filing documentation, paired alongside its earlier 1961 Act reference so practitioners and taxpayers can cross-verify before filing.
        </p>
        <p>
          <strong>Regime Labels Explained:</strong> <em>New regime</em> is the default (Sec 202). <em>Either regime</em> breaks apply in both regimes (often with different caps). <em>Old regime</em> breaks require opting out (via Rule 136 in-return election; legacy AY 2026–27: Form 10-IEA). <em>Special rules</em> apply to companies, LLPs, startups, trusts, or treaty rules.
        </p>
        <p>
          <strong>Shared-Cap Guardrails:</strong> Adding cards blindly overstates tax benefits when instruments compete under one legal cap (like PPF + ELSS + EPF + tuition fees inside Section 123 / 80C ₹1,50,000). Our{" "}
          <Link href="/saved" className="text-[#c23b22] underline">
            Saved & Cap Check
          </Link>{" "}
          and{" "}
          <Link href="/compare" className="text-[#c23b22] underline">
            Regime Estimator
          </Link>{" "}
          enforce statutory caps automatically.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif-display text-2xl font-medium text-[#141413]">
          Primary Government of India Sources
        </h2>
        <div className="bg-white border border-[#e3ddd3] rounded-lg divide-y divide-[#efece4]">
          {OFFICIAL_SOURCES.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 flex items-center justify-between gap-4 hover:bg-[#faf7f2] transition-colors group"
            >
              <div>
                <p className="text-sm font-medium text-[#141413] group-hover:text-[#c23b22] group-hover:underline">
                  {s.name}
                </p>
                <p className="text-xs text-[#57534e] mt-0.5">{s.detail}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#c23b22] shrink-0" />
            </a>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif-display text-2xl font-medium text-[#141413]">
          Plain-English Indian Tax Glossary
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GLOSSARY.map((g) => (
            <div
              key={g.term}
              className="bg-white border border-[#e3ddd3] rounded-lg p-4 space-y-1.5"
            >
              <h3 className="text-sm font-semibold text-[#141413]">{g.term}</h3>
              <p className="text-xs text-[#57534e] leading-relaxed">{g.meaning}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
