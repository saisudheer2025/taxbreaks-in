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

import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Indian Income Tax Calculators & Tools (FY 2026–27)",
  description:
    "Focused standalone FY 2026–27 Indian tax calculators: Old vs. New Regime, Advance Tax & 234B/C, Capital Loss Set-Off, Section 393 TDS Rates, Layoff & Gratuity Shield, Rent 80GG/HRA, NRI Residency & Business Entities.",
  path: "/tools",
});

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
        href: "/tools/msme",
        title: "MSME Sec 37(2)(g) / 43B(h) & 18.75% Interest Auditor",
        desc: "Browser-local CSV auditor for March 31 disallowance risk, Trader/Medium exclusion & multi-rate RBI compounding.",
        badge: "New · Bulk",
        icon: Building2,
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
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Tax Calculators
        </h1>
        <p className="text-sm text-slate-500">
          10 quick, private tools for FY 2026–27—pick what you need.
        </p>
      </div>

      {TOOL_GROUPS.map((grp) => (
        <section key={grp.group} className="space-y-3">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            {grp.group}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {grp.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0 space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.badge}</span>
                    </span>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
