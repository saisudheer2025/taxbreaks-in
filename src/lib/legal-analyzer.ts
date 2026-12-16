import { generateText, Output } from "ai";
import { z } from "zod";
import type { TaxBreak } from "@tax-engine/core";
import { detectDeadlineExtension } from "./calendar-sync";
import { hasHighImpactRuleSignal, matchImpactedBreaks } from "./rss-sync";
import type {
  DynamicChangeItem,
  ExtendedOfficialUpdateItem,
  LiveCalendarDeadline,
} from "./live-types";

export interface LegalAnalysisResult {
  impacted_slugs: string[];
  requires_rule_review: boolean;
  severity: "info" | "amendment" | "deadline_extension" | "rate_or_cap_change";
  summary_plain_english: string;
  verbatim_quote?: string;
  extracted_sections: string[];
  extracted_rules: string[];
  analysis_engine: "ai-gateway" | "deterministic-pdf" | "title-only";
  deadline_change?: {
    target_deadline_id: string;
    old_date: string;
    new_date: string;
    confidence: "high" | "medium";
  } | null;
  dynamic_change_row?: DynamicChangeItem | null;
}

const AiLegalOutputSchema = z.object({
  summary_plain_english: z.string().max(320),
  severity: z.enum([
    "info",
    "amendment",
    "deadline_extension",
    "rate_or_cap_change",
  ]),
  requires_rule_review: z.boolean(),
  rules_or_sections_changed: z.array(z.string()).max(12),
  impacted_break_slugs: z.array(z.string()).max(12),
  verbatim_quote: z.string().max(360).nullable(),
  deadline_change: z
    .object({
      target_deadline_id: z.string(),
      new_date_iso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      confidence: z.enum(["high", "medium"]),
    })
    .nullable(),
  before_rule_summary: z.string().max(160).nullable(),
  after_rule_summary: z.string().max(160).nullable(),
  audience: z.string().max(80).nullable(),
});

function extractVerbatimSentence(docText: string): string | undefined {
  if (!docText || docText.length < 40) return undefined;
  const protectedText = docText
    .replace(/\b(Sl|No|Sec|Rule|Rs|Dr|Mr|Ms|F\.?\s*No|S\.O|G\.S\.R|w\.e\.f)\./gi, "$1<DOT>")
    .replace(/([0-9]+)\.\s*([0-9]+)/g, "$1<DOT>$2");

  const sentences = protectedText
    .split(/(?<=[.;])\s+(?=[A-Z0-9(“"])/)
    .map((s) => s.replace(/<DOT>/g, ".").trim())
    .filter((s) => s.length >= 45 && s.length <= 340);

  const priority = sentences.find((s) =>
    /\b(substitut|amend|extend|due date|omitted|inserted|shall be|with effect from|w\.e\.f|rule\s+\d+|section\s+\d+)\b/i.test(
      s
    )
  );
  if (priority) return priority;
  return sentences[0] ?? docText.slice(0, 260);
}

function extractSectionsAndRules(text: string): {
  sections: string[];
  rules: string[];
} {
  const sections = new Set<string>();
  const rules = new Set<string>();

  for (const m of text.matchAll(
    /\b(?:Section|Sec\.?|u\/s)\s+([0-9]+[A-Za-z0-9()-]*)/gi
  )) {
    sections.add(`Section ${m[1]}`);
  }
  for (const m of text.matchAll(/\bRule\s+([0-9]+[A-Za-z0-9()-]*)/gi)) {
    rules.add(`Rule ${m[1]}`);
  }

  return {
    sections: Array.from(sections).slice(0, 12),
    rules: Array.from(rules).slice(0, 12),
  };
}

function mapDeadlineHintToId(
  hint: string,
  newDateIso: string,
  deadlines: LiveCalendarDeadline[]
): LiveCalendarDeadline | undefined {
  const newYear = Number(newDateIso.slice(0, 4));
  const sameYear = deadlines.filter(
    (d) => Number(d.date.slice(0, 4)) === newYear && d.date < newDateIso
  );
  const candidates =
    sameYear.length > 0
      ? sameYear
      : deadlines.filter((d) => {
          const dYear = Number(d.date.slice(0, 4));
          return Math.abs(dYear - newYear) <= 1 && d.date < newDateIso;
        });

  if (/audit\s*report|3cd|10b|10da/i.test(hint)) {
    return (
      candidates.find((d) => d.id.includes("tax-audit-report")) ??
      candidates.find((d) => /audit report/i.test(d.title))
    );
  }
  if (/belated|revised/i.test(hint)) {
    return candidates.find((d) => d.id.includes("belated"));
  }
  if (/advance tax/i.test(hint)) {
    return candidates.find((d) => d.id.includes("adv-tax"));
  }
  if (/itr/i.test(hint)) {
    return (
      candidates.find((d) => d.id === "itr-fy2627-salaried") ??
      candidates.find((d) => d.id.includes("non-audit")) ??
      candidates.find((d) => /itr/i.test(d.title))
    );
  }
  return undefined;
}

function quoteAppearsInSource(quote: string, sourceText: string): boolean {
  const normQ = quote.toLowerCase().replace(/\s+/g, " ").trim();
  const normS = sourceText.toLowerCase().replace(/\s+/g, " ");
  if (normQ.length < 25) return false;
  if (normS.includes(normQ)) return true;
  // Check 45-char core slice in case of minor punctuation trimming
  const anchor = normQ.slice(0, Math.min(45, normQ.length));
  return anchor.length >= 25 && normS.includes(anchor);
}

function hasAiGatewayCredentials(): boolean {
  return Boolean(
    process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN
  );
}

export async function analyzeOfficialNotice(
  item: ExtendedOfficialUpdateItem,
  extractedDocText: string | null,
  breaks: TaxBreak[],
  deadlines: LiveCalendarDeadline[]
): Promise<LegalAnalysisResult> {
  const docText = (extractedDocText || "").trim();
  const fullText = `${item.title} ${item.summary} ${docText}`.trim();

  const deterministicMatch = matchImpactedBreaks(fullText, breaks);
  const { sections, rules } = extractSectionsAndRules(fullText);
  const verbatimFallback = extractVerbatimSentence(docText);

  const extProposal = detectDeadlineExtension(item.title, docText);
  let matchedDeadlineChange: LegalAnalysisResult["deadline_change"] = null;
  if (extProposal) {
    const target = mapDeadlineHintToId(
      extProposal.targetHint,
      extProposal.detectedDateIso,
      deadlines
    );
    if (target && target.date < extProposal.detectedDateIso) {
      const hasSection119Or263 = /\b(119|263|extension\s+of\s+time\s+limit|extends\s+the\s+due\s+date)\b/i.test(
        fullText
      );
      matchedDeadlineChange = {
        target_deadline_id: target.id,
        old_date: target.date,
        new_date: extProposal.detectedDateIso,
        confidence: hasSection119Or263 ? "high" : "medium",
      };
    }
  }

  const isRateOrCapChange =
    item.category !== "Press Release" &&
    /\b(rate|slab|rebate|ceiling|exemption|threshold|deduction|allowance|surcharge)\b/i.test(
      fullText
    ) &&
    /\b(substitut|amend|increas|reduc|insert|rules,?\s*20\d{2}|finance\s+act)\b/i.test(
      fullText
    );

  const deterministicSeverity: LegalAnalysisResult["severity"] =
    matchedDeadlineChange
      ? "deadline_extension"
      : isRateOrCapChange
        ? "rate_or_cap_change"
        : deterministicMatch.requiresRuleReview ||
            hasHighImpactRuleSignal(fullText)
          ? "amendment"
          : "info";

  const deterministicEngine: LegalAnalysisResult["analysis_engine"] =
    docText.length >= 60 ? "deterministic-pdf" : "title-only";

  const baseResult: LegalAnalysisResult = {
    impacted_slugs: deterministicMatch.impactedSlugs,
    requires_rule_review:
      deterministicMatch.requiresRuleReview || deterministicSeverity !== "info",
    severity: deterministicSeverity,
    summary_plain_english: verbatimFallback
      ? verbatimFallback.slice(0, 280)
      : item.summary,
    verbatim_quote: verbatimFallback,
    extracted_sections: sections,
    extracted_rules: rules,
    analysis_engine: deterministicEngine,
    deadline_change: matchedDeadlineChange,
    dynamic_change_row:
      deterministicSeverity !== "info"
        ? {
            item: item.reference_no || item.title.slice(0, 72),
            before:
              matchedDeadlineChange?.old_date
                ? `Previous due date: ${matchedDeadlineChange.old_date}`
                : "Prior notified rule / statutory baseline",
            now:
              matchedDeadlineChange?.new_date
                ? `Extended to ${matchedDeadlineChange.new_date}`
                : (verbatimFallback ?? item.title).slice(0, 155),
            audience: "Check affected breaks & filing rules",
            slug: deterministicMatch.impactedSlugs[0] ?? null,
            sourceLabel: item.reference_no,
            sourceUrl: item.source_url,
            published_date: item.published_date,
            reference_no: item.reference_no,
          }
        : null,
  };

  // Optional AI Semantic Extraction via Vercel AI Gateway (never mocked; strict quote verification)
  if (
    !hasAiGatewayCredentials() ||
    docText.length < 80 ||
    (!baseResult.requires_rule_review && item.category === "Press Release")
  ) {
    return baseResult;
  }

  try {
    const candidateBreaks = breaks
      .filter(
        (b) =>
          deterministicMatch.impactedSlugs.includes(b.slug) ||
          b.featured_rank !== undefined
      )
      .slice(0, 40)
      .map((b) => `${b.slug}: ${b.title} (${b.act_2025_section}; ${b.act_1961_section ?? ""})`)
      .join("\n");

    const deadlineCatalog = deadlines
      .map((d) => `${d.id} [${d.date}]: ${d.title}`)
      .join("\n");

    const modelId = process.env.AI_GATEWAY_MODEL || "google/gemini-2.5-flash";
    const { output } = await generateText({
      model: modelId,
      output: Output.object({ schema: AiLegalOutputSchema }),
      prompt: [
        "You are an Indian Income Tax statutory analyst verifying an official CBDT/GoI notice.",
        "Extract ONLY facts directly supported by the official text below. Do NOT guess or invent numbers.",
        "",
        `Notice Title: ${item.title}`,
        `Reference: ${item.reference_no} (${item.published_date})`,
        "",
        "Official Extracted Document Text:",
        docText.slice(0, 12_000),
        "",
        "Candidate TaxBreak Slugs (choose only genuinely affected slugs):",
        candidateBreaks,
        "",
        "Current Calendar Deadlines:",
        deadlineCatalog,
        "",
        "Return strict JSON matching the schema. Set verbatim_quote to an exact verbatim sentence copied from the document text.",
      ].join("\n"),
    });

    if (!output) return baseResult;

    const validSlugs = new Set(breaks.map((b) => b.slug));
    const verifiedSlugs = Array.from(
      new Set([
        ...deterministicMatch.impactedSlugs,
        ...output.impacted_break_slugs.filter((s) => validSlugs.has(s)),
      ])
    ).slice(0, 12);

    const verifiedQuote =
      output.verbatim_quote && quoteAppearsInSource(output.verbatim_quote, docText)
        ? output.verbatim_quote
        : verbatimFallback;

    let verifiedDeadlineChange = matchedDeadlineChange;
    if (output.deadline_change) {
      const target = deadlines.find(
        (d) => d.id === output.deadline_change?.target_deadline_id
      );
      if (
        target &&
        target.date < output.deadline_change.new_date_iso &&
        docText.includes(output.deadline_change.new_date_iso.slice(0, 4))
      ) {
        verifiedDeadlineChange = {
          target_deadline_id: target.id,
          old_date: target.date,
          new_date: output.deadline_change.new_date_iso,
          confidence: output.deadline_change.confidence,
        };
      }
    }

    const dynamicRow: DynamicChangeItem | null =
      output.severity !== "info" || output.before_rule_summary || output.after_rule_summary
        ? {
            item: item.reference_no || item.title.slice(0, 72),
            before:
              output.before_rule_summary ||
              (verifiedDeadlineChange
                ? `Due date ${verifiedDeadlineChange.old_date}`
                : "Prior rule"),
            now:
              output.after_rule_summary ||
              (verifiedDeadlineChange
                ? `Extended to ${verifiedDeadlineChange.new_date}`
                : output.summary_plain_english),
            audience: output.audience || "Check affected provisions",
            slug: verifiedSlugs[0] ?? null,
            sourceLabel: item.reference_no,
            sourceUrl: item.source_url,
            published_date: item.published_date,
            reference_no: item.reference_no,
          }
        : baseResult.dynamic_change_row ?? null;

    return {
      impacted_slugs: verifiedSlugs,
      requires_rule_review:
        output.requires_rule_review || baseResult.requires_rule_review,
      severity: output.severity,
      summary_plain_english: output.summary_plain_english,
      verbatim_quote: verifiedQuote,
      extracted_sections: Array.from(
        new Set([...sections, ...output.rules_or_sections_changed])
      ).slice(0, 12),
      extracted_rules: rules,
      analysis_engine: "ai-gateway",
      deadline_change: verifiedDeadlineChange,
      dynamic_change_row: dynamicRow,
    };
  } catch (err) {
    console.warn(
      `[legal-analyzer] AI Gateway unavailable, using deterministic PDF analysis: ${(err as Error).message}`
    );
    return baseResult;
  }
}
