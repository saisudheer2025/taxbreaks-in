import Link from "next/link";
import { Suspense } from "react";
import { FileCode2, FileJson, FileText } from "lucide-react";
import { AgentHubClient } from "@/components/AgentHubClient";
import { AgentSkillsPack } from "@/components/AgentSkillsPack";
import { FeatureRequestForm } from "@/components/FeatureRequestForm";
import { loadTaxAgentSkills } from "@/lib/skills";
import { getPublicGitHubRepo, isGitHubTriageConfigured } from "@/lib/env-status";
import { getSiteUrl } from "@/lib/site-url";

export const metadata = {
  title: "AI Tax Prompt Studio & Machine-Readable Data",
  description:
    "Customizable bring-your-own-data prompts for Claude, ChatGPT, and Gemini alongside structured JSON and Markdown endpoints for Indian Tax Year 2026–27.",
  alternates: { canonical: "/agent" },
};

export default function AgentPage() {
  const siteUrl = getSiteUrl();
  const skills = loadTaxAgentSkills();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c23b22] mb-1">
          AI Tax Copilot & Prompt Studio
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#141413]">
          Hand the tax code (with your numbers) to any AI
        </h1>
        <p className="text-sm text-[#57534e] mt-2 max-w-3xl">
          Pick one of 8 structured Tax Year 2026–27 workflows, customize it with your own figures or Form 16/AIS details, and run it in Claude, ChatGPT, or Gemini grounded in verified primary Gazette links.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-[#e3ddd3] pb-3">
        <Link
          href="/skills"
          className="px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-[#e3ddd3] bg-white text-[#57534e] hover:text-[#141413]"
        >
          AI Skills (.zip &amp; CLI)
        </Link>
        <Link
          href="/agent"
          className="px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium bg-[#141413] text-white"
        >
          BYOD Prompt Studio
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <a
          href="/breaks.json"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-[#e4dccf] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
        >
          <FileJson className="w-5 h-5 text-[#c23b22] mb-2" />
          <p className="font-medium text-sm text-[#1c1917]">/breaks.json</p>
          <p className="text-xs text-[#57534e] mt-1">
            All 412 provisions, cap groups, primary Gazette URLs & deadlines in JSON.
          </p>
        </a>

        <a
          href="/breaks.md"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-[#e4dccf] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
        >
          <FileText className="w-5 h-5 text-[#c23b22] mb-2" />
          <p className="font-medium text-sm text-[#1c1917]">/breaks.md</p>
          <p className="text-xs text-[#57534e] mt-1">
            Complete Markdown statutory handbook ready for LLM context windows.
          </p>
        </a>

        <a
          href="/llms.txt"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-[#e4dccf] rounded-lg p-4 hover:border-[#c23b22] transition-colors"
        >
          <FileCode2 className="w-5 h-5 text-[#c23b22] mb-2" />
          <p className="font-medium text-sm text-[#1c1917]">/llms.txt</p>
          <p className="text-xs text-[#57534e] mt-1">
            Index of every <code className="text-[11px]">/breaks/&lt;slug&gt;.md</code> dossier route.
          </p>
        </a>
      </div>

      <Suspense
        fallback={
          <div className="h-96 bg-white border border-[#e3ddd3] rounded-lg animate-pulse" />
        }
      >
        <AgentHubClient siteUrl={siteUrl} />
      </Suspense>

      <AgentSkillsPack skills={skills} />

      <FeatureRequestForm
        defaultKind="agent_skill"
        triageConfigured={isGitHubTriageConfigured()}
        githubRepo={getPublicGitHubRepo()}
      />
    </div>
  );
}
