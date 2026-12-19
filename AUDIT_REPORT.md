# TaxBreaks.in — Full Audit Report

**Branch:** `fix/full-audit`
**Date:** 2026-12-19
**Scope:** Home page, Calendar page, Break detail pages, ICS calendar, format utilities, metadata/SEO
**Verification:** `npm run typecheck`, `npm run lint`, `npm run test` (56 tests), `npm run build` (915 pages) — all green

---

## Summary of Findings

| Severity | Count | Category |
|----------|-------|----------|
| P0 | 2 | False trust claims (CBDT sync) |
| P1 | 5 | SEO, UX, content clarity |
| P2 | 1 | Duplicate .ics file references |

---

## P0 — False Trust Claims (Misleading "Synced with CBDT")

### P0-1: Home page claims "Synced daily with CBDT" — UNVERIFIED / FALSE

**File:** `src/app/page.tsx:121` (removed)

The hero section displayed a `ShieldCheck` badge with text "Synced daily with CBDT". RSS official sources return HTTP 403 (per master prompt hypothesis), so no daily sync occurs. This is a false trust claim.

**Fix:** Removed the "Synced daily with CBDT" badge and its `ShieldCheck` icon. Kept the "100% private on your phone" badge.

### P0-2: Calendar page claims "auto-synced with CBDT" + shows "Synced · date" badge — UNVERIFIED / FALSE

**File:** `src/app/calendar/page.tsx:59,61-66` (removed)

The calendar page subtitle said "Advance tax, proof cutoffs & ITR due dates—auto-synced with CBDT." and a pill badge showed "Synced · {lastSyncDate}". Same root cause: RSS sources are blocked (403), so no live sync happens.

**Fix:** Changed subtitle to "Advance tax, proof cutoffs & ITR due dates for Tax Year 2026–27." Removed the sync badge and the `lastSyncDate` computation. Removed unused `RefreshCw` import.

---

## P1 — SEO, UX, Content Clarity

### P1-1: og:title mismatch with HTML title on break detail pages

**File:** `src/app/breaks/[slug]/page.tsx:82,86`

HTML `<title>` was `item.title` but `og:title` was `${item.title} (${item.act_2025_section})`. Inconsistent between the page title tag and Open Graph tag.

**Fix:** Changed `openGraph.title` to `item.title` to match the HTML title.

### P1-2: Hardcoded "Verified 2026-12-12" fallback date

**File:** `src/app/breaks/[slug]/page.tsx:503`

The "Verified" chip used `formatIndiaDate(item.last_verified ?? "2026-12-12")`, fabricating a verification date when none exists.

**Fix:** Conditionally render "Verified {date}" when `last_verified` exists, or just "Verified" when it does not. Removed the hardcoded fallback.

### P1-3: Empty accordion sections render with no content

**File:** `src/app/breaks/[slug]/page.tsx:548-632`

Accordion 1 ("FY 2026–27 Changes & CBDT Circulars") and Accordion 2 ("Allied Laws, Rules & Settled Judicial Principles") always rendered, even when `fy2026Changes`, `circularGuidance`, `linkedUpdates`, `relatedLaws`, and `judicialPrinciples` were all empty. This creates empty collapsible sections with no content.

**Fix:** Wrapped both accordions in conditional rendering — Accordion 1 shows only if any of its three content sources is non-empty; Accordion 2 shows only if `relatedLaws` or `judicialPrinciples` is non-empty.

### P1-4: Ambiguous "31 Jul / 31 Aug" deadline text

**File:** `src/app/breaks/[slug]/page.tsx:46`

`formatDeadlineSummary("aug_31")` returned "Claim in ITR by 31 Jul / 31 Aug", which is ambiguous (suggests both dates apply). The `aug_31` code specifically means August 31 for non-audit business (confirmed in `src/components/DirectoryExplorer.tsx:41`).

**Fix:** Changed to "Claim in ITR by 31 Aug (non-audit business)".

### P1-5: `formatDeadlineSummary` not testable (embedded in page component)

**File:** `src/app/breaks/[slug]/page.tsx` → `src/lib/format.ts`

The `formatDeadlineSummary` function was defined inline inside the page component, making it impossible to unit test.

**Fix:** Extracted `formatDeadlineSummary` to `src/lib/format.ts` as an exported function. Updated the page to import it. Added 6 test cases in `src/lib/format.test.ts` covering all deadline codes including the ambiguous `aug_31` case.

---

## P2 — Duplicate .ics File References

### P2-1: Two .ics files serve the same purpose

**Files:** `public/tax-calendar-2026-27.ics` (static, built at build time, gitignored) vs `src/app/calendar.ics/route.ts` (dynamic, revalidates every 15 min)

The `ReminderSignupForm` linked to `/tax-calendar-2026-27.ics` (static, stale at build time) while the Calendar page linked to `/calendar.ics` (dynamic, live). Confusing duplication.

**Fix:** Changed `ReminderSignupForm` (`src/components/ReminderSignupForm.tsx:69-71`) to link to `/calendar.ics` (the dynamic route), unifying on the live version.

---

## Remaining Items (Not Fixed in This Session)

| Item | Severity | Reason |
|------|----------|--------|
| Verify Vercel cron actually runs / RSS 403 persists in production | P0 | Requires Vercel dashboard access |
| Lighthouse / axe accessibility audit | P1 | No browser available in this environment |
| Confirm canonical domain (`taxbreaks.in` vs `taxbreaks-in.vercel.app`) | P1 | Requires Vercel project settings |
| Run `scripts/validate-catalog.mjs` against built `breaks.json` | P2 | Not yet executed |

---

## Test Results

- **TypeScript typecheck:** Pass
- **ESLint:** Pass
- **Vitest:** 56 tests pass (50 pre-existing + 6 new for `formatDeadlineSummary`)
- **Next.js build:** 915 pages generated successfully
