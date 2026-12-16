## Library Exports & Utilities

### src/lib/content.ts
  fn loadAllBreaks, fn loadCapGroups, fn loadTaxMyths, fn loadCalendarDeadlines, fn loadOfficialUpdates, fn loadLastSyncDate, fn getBreakBySlug, fn formatBreakAsMarkdown, fn getLiveAutomationState, fn getLiveOfficialUpdates, fn getLiveCalendarDeadlines, fn getLiveBreakAlerts, fn getLiveLastSyncDate

### src/lib/calendar-sync.ts
  fn detectDeadlineExtension, fn ensureNextFyCalendarDeadlines

### src/lib/doc-extractor.ts
  fn extractOfficialDocumentText

### src/lib/legal-analyzer.ts
  fn analyzeOfficialNotice

### src/lib/live-store.ts
  fn loadSeedStateFromRepo, fn readLiveStateRaw, fn writeLiveState, fn invalidateLiveCaches

### src/lib/live-sync-orchestrator.ts
  fn runLiveStatutorySync

### src/lib/notifications.ts
  fn dispatchUrgentOwnerAlerts, fn dispatchWeeklyOwnerDigest

### src/lib/format.ts
  fn formatInr, fn formatIndiaDate (Formats an ISO YYYY-MM-DD date into Indian standard "DD MMM YYYY")

### src/lib/ics.ts
  fn generateIcsCalendar

### src/lib/legal-context.ts
  fn resolveLegalDossierContext

### src/lib/rate-limit.ts
  fn checkRateLimit, fn resetRateLimiterForTests

### src/lib/prompt-templates.ts
  const PROMPT_TEMPLATES

### src/lib/rss-sync.ts
  fn isTaxRelevantText, fn matchImpactedBreaks, fn parseRssItems, fn parseITDLatestNewsHtml

### src/lib/schemas.ts
  const EntityTypeYamlSchema, const TaxBreakYamlSchema, const OfficialUpdateYamlSchema, const CapGroupYamlSchema, const TaxMythYamlSchema, const CalendarDeadlineYamlSchema

### src/lib/skills.ts
  fn loadTaxAgentSkills

### src/lib/zip.ts
  fn createZipArchive

### src/lib/slugs.ts
  fn slugifyLabel, fn getAllTopicEntries, fn getAllEntityEntries, fn getAllPersonaEntries

### src/lib/storage.ts
  fn readSavedSlugs, fn writeSavedSlugs, fn toggleSavedSlug, fn useSavedSlugs, fn readStoredProfile, fn writeStoredProfile, fn useStoredProfile, fn encodeSlugsForShare, fn decodeSlugsFromShare, const SAVED_SLUGS_KEY

### src/lib/tokens.ts
  fn stripCrlf, fn generateRandomToken, fn hashToken, fn timingSafeEqualHex

### packages/tax-engine/src/public-assistants.ts
  fn computeSec80GGDeduction, fn determineResidencyStatusSec6, fn computeAdvanceTaxSchedule, fn recommendItrAndForms

