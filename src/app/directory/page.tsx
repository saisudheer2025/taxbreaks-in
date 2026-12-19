import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { loadAllBreaks, loadCapGroups } from "@/lib/content";
import { buildPageMetadata } from "@/lib/metadata";
import {
  DirectoryExplorer,
  type DirectoryBreakSummary,
} from "@/components/DirectoryExplorer";

export const revalidate = 900;

export const metadata: Metadata = buildPageMetadata({
  title: "All 412 Indian Tax Savers Directory (FY 2026–27)",
  description:
    "Search and filter all 412 Indian income tax deductions, exemptions, and special rates mapped across Income-tax Act 2025 & 1961.",
  path: "/directory",
});

export default function DirectoryPage() {
  const breaks = loadAllBreaks();
  const capGroups = loadCapGroups();

  const directoryBreaks: DirectoryBreakSummary[] = breaks.map((b) => ({
    slug: b.slug,
    title: b.title,
    summary: b.summary,
    regime: b.regime,
    kind: b.kind,
    done_by: b.done_by,
    entity_types: b.entity_types,
    topics: b.topics,
    personas: b.personas,
    act_2025_section: b.act_2025_section,
    act_1961_section: b.act_1961_section,
    deadline_code: b.deadline_code,
    cap_group_id: b.cap_group_id,
    max_claim_amount_inr: b.max_claim_amount_inr,
    max_tax_savings_top_slab_inr: b.max_tax_savings_top_slab_inr,
    amount_label: b.amount_label,
    featured_rank: b.featured_rank,
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Tax Savers Directory
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Search all {breaks.length} deductions, exemptions, and rebates for FY 2026–27—filter by your job, situation, or regime.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Mapped 1961 ↔ 2025 Act</span>
        </span>
      </div>

      <DirectoryExplorer breaks={directoryBreaks} capGroups={capGroups} />
    </div>
  );
}
