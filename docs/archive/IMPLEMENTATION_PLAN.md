# TaxBreaks.in — Implementation Plan

**Branch:** `fix/full-audit`
**Date:** 2026-12-19
**Status:** Implementation complete, verified green

---

## Changes Applied

### Phase 1-2 — P0: False trust claims removed

| # | File | Change |
|---|------|--------|
| 1 | `src/app/page.tsx` | Removed "Synced daily with CBDT" badge + `ShieldCheck` import |
| 2 | `src/app/calendar/page.tsx` | Removed "auto-synced with CBDT" subtitle, sync badge, `lastSyncDate` computation, `RefreshCw` import |

### Phase 3-7 — P1: SEO / UX / content fixes

| # | File | Change |
|---|------|--------|
| 3 | `src/app/breaks/[slug]/page.tsx` | `openGraph.title` now matches HTML title (`item.title`) |
| 4 | `src/app/breaks/[slug]/page.tsx` | Removed hardcoded `"2026-12-12"` verified-date fallback; conditionally render date or just "Verified" |
| 5 | `src/app/breaks/[slug]/page.tsx` | Accordion 1 & 2 now conditionally render only when content exists |
| 6 | `src/app/breaks/[slug]/page.tsx` | `aug_31` deadline text changed from "31 Jul / 31 Aug" to "31 Aug (non-audit business)" |
| 6b | `src/lib/format.ts` | Extracted `formatDeadlineSummary` from page component into exported utility |
| 6b | `src/lib/format.test.ts` | Added 6 test cases covering all deadline codes + unknown codes |

### Phase 8 — P2: .ics unification

| # | File | Change |
|---|------|--------|
| 7 | `src/components/ReminderSignupForm.tsx` | Changed download link from `/tax-calendar-2026-27.ics` to `/calendar.ics` (dynamic route) |

---

## Verification Results

| Check | Result |
|-------|--------|
| `npm run typecheck` | Pass |
| `npm run lint` | Pass |
| `npm run test` (vitest) | 56 tests pass (50 pre-existing + 6 new) |
| `npm run build` | 915 pages generated successfully |

---

## Remaining Items (Blocked / Deferred)

| Item | Severity | Blocker |
|------|----------|---------|
| Verify Vercel cron runs; RSS 403 persists in production | P0 | Requires Vercel dashboard access |
| Lighthouse / axe accessibility audit | P1 | No browser available in this environment |
| Confirm canonical domain | P1 | Requires Vercel project settings |
| Run `scripts/validate-catalog.mjs` against built `breaks.json` | P2 | Not yet executed |

---

## Commit Plan

Commit all changes to `fix/full-audit` with a message like:

```
fix(audit): remove false CBDT sync claims; fix SEO/UX/content issues

- Remove "Synced daily with CBDT" badge from home page
- Remove "auto-synced with CBDT" + sync badge from calendar page
- Align og:title with HTML title on break detail pages
- Remove hardcoded "Verified 2026-12-12" fallback date
- Conditionally render empty accordion sections on break pages
- Clarify aug_31 deadline to "31 Aug (non-audit business)"
- Extract formatDeadlineSummary to src/lib/format.ts with tests
- Unify .ics download link on dynamic /calendar.ics route
```
