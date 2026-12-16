import { z } from "zod";
import {
  CalendarDeadlineYamlSchema,
  OfficialUpdateYamlSchema,
} from "./schemas";

export const AnalysisEngineSchema = z.enum([
  "ai-gateway",
  "deterministic-pdf",
  "title-only",
]);

export const UpdateSeveritySchema = z.enum([
  "info",
  "amendment",
  "deadline_extension",
  "rate_or_cap_change",
]);

export const ExtendedOfficialUpdateSchema = OfficialUpdateYamlSchema.extend({
  verbatim_quote: z.string().optional(),
  extracted_sections: z.array(z.string()).optional(),
  extracted_rules: z.array(z.string()).optional(),
  analysis_engine: AnalysisEngineSchema.optional(),
  corroborated_by: z.array(z.string()).optional(),
  severity: UpdateSeveritySchema.optional(),
  pdf_url: z.string().url().optional(),
});

export type ExtendedOfficialUpdateItem = z.infer<
  typeof ExtendedOfficialUpdateSchema
>;

export const LiveCalendarDeadlineSchema = CalendarDeadlineYamlSchema.extend({
  previous_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  extended_by_ref: z.string().optional(),
  extended_by_url: z.string().url().optional(),
  updated_at: z.string().optional(),
});

export type LiveCalendarDeadline = z.infer<typeof LiveCalendarDeadlineSchema>;

export const WatchlistEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string().url(),
  last_status: z.number().nullable(),
  content_sha256: z.string().nullable(),
  last_checked_at: z.string(),
});

export type WatchlistEntry = z.infer<typeof WatchlistEntrySchema>;

export const BreakAlertRecordSchema = z.object({
  slug: z.string(),
  level: z.enum(["info", "amendment", "deadline_extension", "clash"]),
  headline: z.string(),
  summary: z.string(),
  verbatim_quote: z.string().optional(),
  reference_no: z.string(),
  published_date: z.string(),
  source_url: z.string().url(),
  analysis_engine: AnalysisEngineSchema,
  requires_math_review: z.boolean(),
});

export type BreakAlertRecord = z.infer<typeof BreakAlertRecordSchema>;

export const ClashRecordSchema = z.object({
  id: z.string(),
  status: z.enum(["active", "resolved"]),
  kind: z.enum([
    "unconfirmed_web_consensus",
    "deadline_extension_conflict",
    "statutory_math_review",
    "source_unavailable",
  ]),
  title: z.string(),
  summary: z.string(),
  detected_at: z.string(),
  impacted_slugs: z.array(z.string()),
  primary_refs: z.array(z.string()),
  secondary_refs: z.array(
    z.object({
      title: z.string(),
      url: z.string(),
      source: z.string(),
      published_date: z.string(),
    })
  ),
});

export type ClashRecord = z.infer<typeof ClashRecordSchema>;

export const DynamicChangeItemSchema = z.object({
  item: z.string(),
  before: z.string(),
  now: z.string(),
  audience: z.string(),
  slug: z.string().nullable(),
  sourceLabel: z.string(),
  sourceUrl: z.string(),
  published_date: z.string(),
  reference_no: z.string(),
});

export type DynamicChangeItem = z.infer<typeof DynamicChangeItemSchema>;

export const SourceHealthItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string(),
  kind: z.enum(["primary_rss", "primary_pdf", "secondary_rss"]),
  status: z.union([z.number(), z.literal("ERR")]),
  items_fetched: z.number().int().nonnegative(),
  last_checked_at: z.string(),
});

export type SourceHealthItem = z.infer<typeof SourceHealthItemSchema>;

export const SyncRunRecordSchema = z.object({
  run_id: z.string(),
  started_at: z.string(),
  completed_at: z.string(),
  region: z.string(),
  analysis_engine: z.enum(["ai-gateway", "deterministic-pdf", "mixed"]),
  sources_ok: z.number().int().nonnegative(),
  sources_total: z.number().int().nonnegative(),
  new_official_items: z.number().int().nonnegative(),
  pdfs_extracted: z.number().int().nonnegative(),
  auto_applied_deadlines: z.number().int().nonnegative(),
  active_clashes: z.number().int().nonnegative(),
  notes: z.array(z.string()),
});

export type SyncRunRecord = z.infer<typeof SyncRunRecordSchema>;

export const LiveAutomationStateSchema = z.object({
  schema_version: z.literal(1),
  updated_at: z.string(),
  last_digest_sent_at: z.string().optional(),
  updates: z.array(ExtendedOfficialUpdateSchema),
  deadlines: z.array(LiveCalendarDeadlineSchema),
  watchlist: z.array(WatchlistEntrySchema),
  break_alerts: z.record(z.string(), z.array(BreakAlertRecordSchema)),
  clashes: z.array(ClashRecordSchema),
  dynamic_changes: z.array(DynamicChangeItemSchema),
  source_health: z.array(SourceHealthItemSchema),
  sync_runs: z.array(SyncRunRecordSchema),
});

export type LiveAutomationState = z.infer<typeof LiveAutomationStateSchema>;
