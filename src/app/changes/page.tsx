import Link from "next/link";
import { ExternalLink, RefreshCw } from "lucide-react";
import { getLiveAutomationState } from "@/lib/content";
import { formatIndiaDate } from "@/lib/format";
import { PrintLetterhead } from "@/components/PrintLetterhead";
import { buildPageMetadata } from "@/lib/metadata";

export const revalidate = 900;

export const metadata = buildPageMetadata({
  title: "What Changed in FY 2026–27 (Income-tax Act, 2025, Finance Act & Rules 2026)",
  description:
    "Side-by-side comparison of major statutory tax changes taking effect in Indian Tax Year 2026–27 across individuals, MSMEs, LLPs, and companies—with primary Gazette & Rules links.",
  path: "/changes",
});

const EGAZETTE_2025 = "https://egazette.gov.in/WriteReadData/2025/265620.pdf";
const EGAZETTE_FA26 = "https://egazette.gov.in/WriteReadData/2026/271439.pdf";
const RULES_2026 =
  "https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-03/En-Notified-IT-Rules-2026-20-03-2026.pdf";

const CHANGES = [
  {
    item: "Governing Statute & Unified Tax Year",
    before: "Income-tax Act, 1961 (Assessment Year / Previous Year split)",
    now: "Income-tax Act, 2025 (Single 'Tax Year' from 1 Apr 2026)",
    audience: "All taxpayers & practitioners",
    slug: "standard-deduction-salaried",
    sourceLabel: "IT Act 2025 (Gazette)",
    sourceUrl: EGAZETTE_2025,
  },
  {
    item: "New Tax Regime Slabs (Sec 202 / 115BAC)",
    before: "0–3L Nil, 3–7L 5%, 7–10L 10%, 10–12L 15%, 12–15L 20%, >15L 30%",
    now: "0–4L Nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L 20%, 20–24L 25%, >24L 30%",
    audience: "Individuals & HUFs",
    slug: "new-regime-individual-tax-slabs",
    sourceLabel: "Sec 202 (p. 226)",
    sourceUrl: `${EGAZETTE_2025}#page=226`,
  },
  {
    item: "Resident Individual Rebate (Sec 156 / 87A)",
    before: "₹25,000 rebate up to ₹7,00,000 taxable income (New Regime)",
    now: "₹60,000 rebate up to ₹12,00,000 taxable income + marginal relief (₹12.75L salaried)",
    audience: "Resident Individuals",
    slug: "section-156-rebate",
    sourceLabel: "Sec 156 (p. 186)",
    sourceUrl: `${EGAZETTE_2025}#page=186`,
  },
  {
    item: "Standard Deduction (Sec 19(1) / 16(ia))",
    before: "₹50,000 (Old & earlier New Regime)",
    now: "₹75,000 (New Regime) / ₹50,000 (Old Regime)",
    audience: "Salaried & Pensioners",
    slug: "standard-deduction-salaried",
    sourceLabel: "Sec 19(1) (p. 41)",
    sourceUrl: `${EGAZETTE_2025}#page=41`,
  },
  {
    item: "Employer NPS Deduction (Sec 124(1)–(2) / 80CCD(2))",
    before: "10% of Basic+DA (private sector)",
    now: "Up to 14% of Basic+DA in New Regime (10% in Old Regime)",
    audience: "Salaried",
    slug: "employer-nps-80ccd2",
    sourceLabel: "Sec 124 (p. 160)",
    sourceUrl: `${EGAZETTE_2025}#page=160`,
  },
  {
    item: "Notified Rules 2026: Salary Allowances & Perquisites",
    before: "Legacy Rule 2BB/Rule 3 limits (₹50/meal, ₹100/mo child edu, ₹5,000 gifts)",
    now: "Meals ₹200/meal, Children Education ₹3,000/mo, Hostel ₹9,000/mo, Non-cash gifts <₹15,000 (Rule 15 & Rule 280)",
    audience: "Salaried & Employers",
    slug: "childrens-education-allowance-from-work",
    sourceLabel: "IT Rules 2026",
    sourceUrl: RULES_2026,
  },
  {
    item: "Non-Audit Business & 44AD/44ADA ITR Due Date",
    before: "31 July deadline for non-audit businesses & professionals",
    now: "31 August 2027 deadline for eligible non-audit business/professional ITRs u/s 263(1) (31 Jul remains for salaried/non-business)",
    audience: "Freelancers, MSMEs & LLPs",
    slug: "august-deadline-for-eligible-non-audit-business-returns",
    sourceLabel: "Finance Act 2026",
    sourceUrl: EGAZETTE_FA26,
  },
  {
    item: "Partner Remuneration Cap (Sec 35(e) / 40(b))",
    before: "90% of first ₹3,00,000 book profit (min ₹1,50,000) + 60% balance",
    now: "90% of first ₹6,00,000 book profit (min ₹3,00,000) + 60% balance",
    audience: "LLPs & Partnership Firms",
    slug: "partner-remuneration-40b",
    sourceLabel: "Sec 35(e) (p. 60)",
    sourceUrl: `${EGAZETTE_2025}#page=60`,
  },
  {
    item: "MSME Delayed Payment Rule (Sec 37(2)(g) / 43B(h))",
    before: "General accrual deduction regardless of vendor MSME status",
    now: "Unpaid Micro & Small vendor dues >15 days (45 days w/ contract) deductible only on actual payment",
    audience: "MSMEs, Companies & Buyers",
    slug: "msme-timely-payment-43bh",
    sourceLabel: "Sec 37(2) (p. 63)",
    sourceUrl: `${EGAZETTE_2025}#page=63`,
  },
  {
    item: "Listed Equity LTCG/STCG & Buyback Rules",
    before: "10% LTCG above ₹1L / 15% STCG / Dividend treatment on buyback",
    now: "12.5% LTCG above ₹1,25,000 / 20% STCG / Updated capital-gains rules on share buybacks u/s 69",
    audience: "Investors & Founders",
    slug: "ltcg-equity-exemption-112a",
    sourceLabel: "Sec 198 / Sec 69",
    sourceUrl: `${EGAZETTE_2025}#page=222`,
  },
  {
    item: "Capital Gains Reinvestment Cap (Sec 82 / 54 & 86 / 54F)",
    before: "No ₹10 crore statutory ceiling on residential reinvestment",
    now: "Capped at ₹10,00,00,000 reinvestment / net consideration",
    audience: "Homeowners & Founders",
    slug: "capital-gains-reinvestment-54f",
    sourceLabel: "Sec 82 / 86",
    sourceUrl: `${EGAZETTE_2025}#page=126`,
  },
  {
    item: "Trust / Non-Profit Registration (Sec 332 / 12AB)",
    before: "Legacy Section 12AB registration framework",
    now: "Streamlined Registered Non-Profit Organisation (RNPO) framework u/s 332 (existing 12AB valid until expiry)",
    audience: "Trusts & Section 8 Cos",
    slug: "rnpo-trust-15pct-accumulation",
    sourceLabel: "Sec 332 (p. 356)",
    sourceUrl: `${EGAZETTE_2025}#page=356`,
  },
];

export default async function ChangesPage() {
  const liveState = await getLiveAutomationState();
  const dynamicChanges = liveState.dynamic_changes;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <PrintLetterhead subtitle="Summary of Key Statutory Changes — Tax Year 2026–27" />

      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
            Statutory Transition · FY 2026–27
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
            What changed for Tax Year 2026–27
          </h1>
          <p className="text-sm text-[#57534e] mt-2 max-w-2xl">
            Key shifts enacted through the Income-tax Act, 2025, Finance Act, 2026, and Notified Income-tax Rules, 2026—each linked directly to its official Gazette text.
          </p>
        </div>

        <Link
          href="/crosswalk"
          className="px-4 py-2 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] shrink-0"
        >
          Open 1961 ↔ 2025 Crosswalk →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHANGES.map((c) => (
          <article
            key={c.item}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/breaks/${c.slug}`}
                  className="text-base font-bold text-slate-900 hover:text-emerald-700 leading-snug"
                >
                  {c.item}
                </Link>
                <span className="shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap">
                  {c.audience}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Earlier Rule
                  </p>
                  <p className="text-slate-600 mt-1 leading-relaxed">{c.before}</p>
                </div>
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    FY 2026–27 Now
                  </p>
                  <p className="text-slate-900 font-semibold mt-1 leading-relaxed">
                    {c.now}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <Link
                href={`/breaks/${c.slug}`}
                className="font-semibold text-emerald-700 hover:underline"
              >
                Open tax guide →
              </Link>
              <a
                href={c.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
              >
                {c.sourceLabel}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {dynamicChanges.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Newly Synced Official Amendments &amp; Extensions</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dynamicChanges.map((dc) => (
              <article
                key={`${dc.reference_no}-${dc.sourceUrl}`}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  {dc.slug ? (
                    <Link
                      href={`/breaks/${dc.slug}`}
                      className="text-base font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {dc.item}
                    </Link>
                  ) : (
                    <h3 className="text-base font-bold text-slate-900">{dc.item}</h3>
                  )}
                  <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap tabular-nums">
                    {formatIndiaDate(dc.published_date)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Earlier
                    </p>
                    <p className="text-slate-600 mt-1">{dc.before}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Latest Official Position
                    </p>
                    <p className="text-slate-900 font-semibold mt-1">{dc.now}</p>
                  </div>
                </div>
                <a
                  href={dc.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  {dc.sourceLabel}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
