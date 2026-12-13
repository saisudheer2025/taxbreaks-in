import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calculator,
  CalendarClock,
  Globe2,
  HeartHandshake,
  Home,
  Scale,
  TrendingDown,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Free Indian Income Tax Calculators & Tools (FY 2026–27)",
  description:
    "Focused standalone FY 2026–27 Indian tax calculators: Old vs. New Regime, Advance Tax & 234B/C, Capital Loss Set-Off, Section 393 TDS Rates, Layoff & Gratuity Shield, Rent 80GG/HRA, NRI Residency & Business Entities.",
  alternates: { canonical: "/tools" },
};

const TOOL_GROUPS = [
  {
    group: "Personal Income, Exit & Investments",
    items: [
      {
        href: "/compare",
        title: "Old vs. New Regime Tax Calculator",
        desc: "Salary, HRA Rule 279, 44AD/44ADA, CG, 80C/80D, TDS/Advance Tax paid & Form 16/Broker CSV/JSON import.",
        badge: "Flagship",
        icon: Calculator,
      },
      {
        href: "/tools/layoff-gratuity",
        title: "Layoff, Severance, Gratuity & EPF Shield",
        desc: "Split taxable severance from exempt gratuity (₹20L), leave encashment (₹25L), retrenchment & <5 yr EPF.",
        badge: "Sec 18–19",
        icon: Briefcase,
      },
      {
        href: "/tools/capital-loss",
        title: "Capital Gains & Loss Set-Off (8-Yr Carry-Forward)",
        desc: "Offset STCL vs LTCL legally, check ₹1.25L 112A exemption & avoid losing carry-forward on belated ITR.",
        badge: "Sec 109–112",
        icon: TrendingDown,
      },
      {
        href: "/tools/rent-80gg",
        title: "Rent Deduction u/s 134 (80GG) & Rule 279 HRA",
        desc: "Claim rent relief if unemployed, freelancing, or without HRA—or check 8-metro 50% HRA rules.",
        badge: "Rule 279",
        icon: Home,
      },
    ],
  },
  {
    group: "Deadlines, TDS, Business & Cross-Border",
    items: [
      {
        href: "/tools/advance-tax",
        title: "Advance Tax Schedule & 234A / 234B / 234C Interest",
        desc: "Exact quarterly instalments (Jun/Sep/Dec/Mar), 15 Mar presumptive option & 60+ senior exemption.",
        badge: "Sec 403–428",
        icon: CalendarClock,
      },
      {
        href: "/tools/tds-rates",
        title: "TDS Rate Finder & Deduction Estimator",
        desc: "FY 2026–27 Section 393 (194A, 194C, 194H, 194I, 194IA, 194IB, 194J) thresholds and quick TDS math.",
        badge: "Sec 393",
        icon: Scale,
      },
      {
        href: "/tools/business",
        title: "MSME 43B(h), LLP 40(b) & Domestic Company 115BAA",
        desc: "Check 15/45-day MSME vendor cutoffs, updated ₹6L LLP partner salary slabs & 22% company option.",
        badge: "Business",
        icon: Building2,
      },
      {
        href: "/tools/residency",
        title: "NRI / RNOR / ROR Residency Determiner",
        desc: "Check 182-day, 120-day ₹15L & Sec 6(7) Deemed Resident rules before filing.",
        badge: "Sec 6",
        icon: Globe2,
      },
      {
        href: "/tools/donations-80g",
        title: "Section 133 (80G) Donation Deduction Checker",
        desc: "Compute qualifying 10% Adjusted GTI ceilings and 50% vs. 100% NGO limits.",
        badge: "Old Regime",
        icon: HeartHandshake,
      },
    ],
  },
];

export default function ToolsDirectoryPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
          Dedicated Calculator Suite · Tax Year 2026–27
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Pick the exact tool for your question
        </h1>
        <p className="text-sm sm:text-base text-[#57534e] max-w-2xl">
          Every calculation runs 100% inside your browser with zero login or server tracking—and maps directly to the Income-tax Act, 2025.
        </p>
      </div>

      {TOOL_GROUPS.map((grp) => (
        <section key={grp.group} className="space-y-4">
          <h2 className="font-serif-display text-2xl font-medium text-[#141413]">
            {grp.group}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {grp.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="bg-white border border-[#e3ddd3] rounded-lg p-5 hover:border-[#c23b22] transition-colors flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#c23b22]">
                        <Icon className="w-4 h-4" />
                        <span>{item.badge}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#57534e] group-hover:text-[#c23b22] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <h3 className="font-serif-display text-xl font-medium text-[#141413]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#57534e] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
