import Link from "next/link";
import { loadAllBreaks } from "@/lib/content";
import { loadTaxAgentSkills } from "@/lib/skills";
import {
  SkillsLibraryClient,
  type ProvisionMicroSkillSummary,
} from "@/components/SkillsLibraryClient";

export const metadata = {
  title: "TaxBreaks.in Skills Library — Claude .zip, ChatGPT, Gemini & CLI",
  description:
    "Download verified Indian Income Tax Year 2026-27 skills for every calculation, layoff transition, and OPC/Startup rule as Claude .zip bundles, ChatGPT/Gemini prompts, and local TypeScript CLI skills.",
  alternates: { canonical: "/skills" },
};

export default function SkillsPage() {
  const skills = loadTaxAgentSkills();
  const breaks = loadAllBreaks();

  const provisions: ProvisionMicroSkillSummary[] = breaks.map((b) => ({
    slug: b.slug,
    title: b.title,
    summary: b.summary,
    plainEnglish: b.plain_english,
    act2025Section: b.act_2025_section,
    act1961Section: b.act_1961_section,
    officialSourceUrl: b.official_source_url,
    topics: b.topics,
    entityTypes: b.entity_types,
    whoQualifies: b.who_qualifies,
    howToClaim: b.how_to_claim,
    watchOutFor: b.watch_out_for,
    workedExample: b.worked_example,
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
          Universal AI Skills Library · Tax Year 2026–27
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Every Indian tax calculation packaged for your AI
        </h1>
        <p className="text-sm text-[#57534e] mt-2 max-w-3xl">
          Grounded verbatim in the <strong>Income-tax Act, 2025</strong>,{" "}
          <strong>Finance Act, 2026</strong>, and <strong>Income-tax Rules, 2026</strong>—exportable as Claude{" "}
          <code>.zip</code> skill uploads, ChatGPT/Gemini system instructions, or zero-network terminal plugins backed by our tested TypeScript engine.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-[#e3ddd3] pb-3">
        <Link
          href="/skills"
          className="px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium bg-[#141413] text-white"
        >
          AI Skills (.zip &amp; CLI)
        </Link>
        <Link
          href="/ai-safety"
          className="px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-[#e3ddd3] bg-white text-[#57534e] hover:text-[#141413]"
        >
          AI Safety &amp; DPDP 2027
        </Link>
      </div>

      <SkillsLibraryClient skills={skills} provisions={provisions} />
    </div>
  );
}
