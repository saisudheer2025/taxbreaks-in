import { z } from "zod";

export const EntityTypeYamlSchema = z.enum([
  "Individual",
  "HUF",
  "Sole Proprietorship",
  "MSME / Udyam",
  "LLP",
  "Partnership Firm",
  "Domestic Company",
  "DPIIT Startup",
  "NRI",
  "Trust / RNPO",
]);

export const StatutorySourceYamlSchema = z.object({
  title: z.string().min(3),
  url: z.string().url(),
  authority: z.enum([
    "Gazette of India",
    "CBDT / ITD",
    "Ministry of Finance",
    "Ministry of MSME",
    "DPIIT",
    "Ministry of Labour",
  ]),
  doc_type: z.enum([
    "Bare Act",
    "Finance Act",
    "Rules",
    "Circular / Notification",
    "Explanatory Memo",
    "e-Filing Guide",
  ]),
});

export const CitationYamlSchema = z.object({
  kind: z.enum(["section", "rule", "circular", "notification", "finance_act"]),
  act: z.string().min(2),
  section: z.string().min(2),
  subsection: z.string().optional(),
  year: z.number().int().nonnegative().optional(),
  url: z.string().url().optional(),
});

export const TaxBreakYamlSchema = z.object({
  id: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(5),
  summary: z.string().min(10).max(320),
  plain_english: z.string().min(10).max(320).optional(),
  status: z.enum(["active", "ended", "check_regime"]),
  regime: z.enum(["new", "old", "either", "special_rules", "check_regime"]),
  kind: z.enum([
    "deduction",
    "exemption",
    "rebate",
    "credit_refund",
    "tax_rate",
    "timing_deferral",
    "income_calc",
    "filing",
  ]),
  done_by: z.enum(["you", "employer", "ca", "bank_or_broker"]),
  entity_types: z.array(EntityTypeYamlSchema).min(1).default(["Individual"]),
  topics: z.array(z.string().min(2)).min(1),
  personas: z.array(z.string().min(2)).min(1),
  act_2025_section: z.string().min(3),
  act_1961_section: z.string().optional(),
  official_source_url: z.string().url(),
  sources: z.array(StatutorySourceYamlSchema).optional(),
  citations: z.array(CitationYamlSchema).default([]),
  cap_group_id: z.string().nullable(),
  max_claim_amount_inr: z.number().nonnegative().nullable(),
  max_tax_savings_top_slab_inr: z.number().nonnegative().nullable(),
  amount_label: z.string().min(2),
  deadline_code: z.enum(["mar_31", "jun_15", "jul_31", "aug_31", "oct_31", "anytime"]),
  when_to_act: z.string().optional(),
  last_verified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  featured_rank: z.number().int().nonnegative().optional(),
  calculator_anchor: z.string().optional(),
  who_qualifies: z.array(z.string().min(5)).min(1),
  how_to_claim: z.array(z.string().min(5)).min(1),
  watch_out_for: z.array(z.string()).default([]),
  itr_forms: z.array(z.string()).optional(),
  compliance_forms: z.array(z.string()).optional(),
  worked_example: z.string().optional(),
});

export const OfficialUpdateYamlSchema = z.object({
  id: z.string().min(2),
  fingerprint: z.string().min(8),
  category: z.enum(["Circular", "Notification", "Press Release", "Act / Rules"]),
  reference_no: z.string().min(2),
  published_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(5),
  summary: z.string().min(10),
  source_url: z.string().url(),
  impacted_slugs: z.array(z.string()).default([]),
  requires_rule_review: z.boolean().default(false),
});

export const CapGroupYamlSchema = z.object({
  id: z.string().min(2),
  label: z.string().min(3),
  shared_limit_inr: z.number().positive(),
  act_2025_ref: z.string().min(3),
  act_1961_ref: z.string().min(3),
  regime_scope: z.enum(["old", "new", "either"]),
  explanation: z.string().min(10),
});

export const TaxMythYamlSchema = z.object({
  id: z.string().min(2),
  claim: z.string().min(10),
  verdict: z.enum(["False", "Misleading", "Partially true — strict limits"]),
  reality: z.string().min(10),
  citation: z.string().min(5),
  topics: z.array(z.string()).min(1),
});

export const CalendarDeadlineYamlSchema = z.object({
  id: z.string().min(2),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(5),
  description: z.string().min(10),
  personas: z.array(z.string()).min(1),
});
