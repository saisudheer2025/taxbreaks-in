---
name: taxcode-statutory-sync-and-build
description: Runbook and engineering standards for maintaining and expanding TaxBreaks.in for tax practitioners, business owners, and individual taxpayers, keeping statutory breaks, forms, and official notifications verified against primary Indian government sources.
---

# TaxBreaks.in — Statutory Sync & Rules-as-Code Standard

Use this skill whenever extending `TaxBreaks.in` (`taxbreaks-in`) with new tax breaks, `@tax-engine/core` rules, taxonomy pages, or automated Government of India feed synchronization.

## 1. Authoritative Primary Sources (Strict Citation Hierarchy)

Never rely on blogs or memory for tax slabs, thresholds, section numbers, or due dates. Ground every statutory figure in primary Government of India publications using `sources[]` with direct PDF or deep links:
1. **Income-tax Act, 2025 (No. 30 of 2025):** `https://egazette.gov.in/WriteReadData/2025/265620.pdf` (use `#page=N` deep links resolved against body sections).
2. **Finance Act, 2026 & Taxation Laws Amendment Act, 2026:** `https://egazette.gov.in/WriteReadData/2026/271439.pdf` and `https://egazette.gov.in/WriteReadData/2026/275521.pdf`.
3. **Notified Income-tax Rules, 2026 (CBDT / e-Filing Portal):** `https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-03/En-Notified-IT-Rules-2026-20-03-2026.pdf`.
4. **Income Tax Department Circulars, Notifications & Latest News:** `https://www.incometax.gov.in/iec/foportal/latest-news` and `https://www.incometaxindia.gov.in/`.
5. **PIB Ministry of Finance Releases:** `https://pib.gov.in/`.

Note that legacy `incometaxindia.gov.in` `.ashx` RSS endpoints frequently return `HTTP 403` to automated clients. Use `src/lib/rss-sync.ts` (`parseITDLatestNewsHtml` + PIB XML feeds) configured in `content/updates/source-watchlist.json`.

## 2. Literate "Rules-as-Code" & Verify-Before-Publish Pipeline

Never let an automated sync directly overwrite statutory slabs or break thresholds without verification:
1. **Fetch & Diff (`npm run sync:feeds` / `.github/workflows/sync-cbdt-feeds.yml`):**
   - Poll `incometax.gov.in/iec/foportal/latest-news` and PIB Finance feeds.
   - Normalize title, publication date, reference ID, official PDF/notice URL, and SHA-256 fingerprint into `content/updates/official-feed.json`.
   - For primary PDFs in `content/updates/source-watchlist.json` (especially `egazette.gov.in`, which rejects `HEAD` and custom bot agents), fetch via standard browser `User-Agent` streaming `GET` hashing response headers + first chunk so Snapshot IDs are never `null`.
   - Match keywords and Dual-Act section tokens (`Section 123`, `80C`, `Section 124`, `80CCD`, `Section 156`, `87A`, `Section 403`, `Rule 164`) to populate `impacted_slugs[]`.
2. **Primary Citation & Link Integrity (`npm run verify:links`):**
   - Run `scripts/verify-links.ts` to verify that every unique `source_url` and `sources[].url` returns `HTTP 200` (avoiding generic homepage root links).
3. **Engine, Schema, SEO & Skill Sync Gate (`npm test` + `npm run typecheck` + `npm run lint` + `npm run build`):**
   - Pair every rule in `packages/tax-engine/src/` with a verbatim statute citation comment and golden test case in `packages/tax-engine/test/golden-cbdt.test.ts`.
   - Enforce Zod validation across all 12 YAML files in `content/breaks/` (`412` breaks across `14` topics and `10` entity types; every `featured_rank` core break must include a verified numeric `worked_example`), `content/cap-groups.yaml`, `content/calendar-2026-27.yaml`, and `content/myths/india-tax-myths.yaml`.
   - Rebuild static machine-readable outputs via `scripts/build-index.ts`: `public/breaks.json`, `public/updates.json`, `public/breaks.md`, `public/llms.txt`, `public/llms-full.txt`, `public/skills.json`, `public/skills/*.md`, `public/skills/*.zip`, and `public/tax-calendar-2026-27.ics`.
   - Keep per-page canonical URLs (never put `alternates: { canonical: "/" }` in `src/app/layout.tsx`), Schema.org JSON-LD, AI crawler `robots.ts`, and `.agents/skills/*/SKILL.md` synced whenever routes or CLI commands change.

## 3. Dual-Audience Authoring Rules

Every YAML break and UI page serves everyday Indian taxpayers alongside tax practitioners:
- **No Exam Framing:** Never add student/exam study-mode copy. Keep explanations clear, practical, and citation-first.
- **Plain-English First:** Populate `plain_english` alongside technical fields (`act_2025_section`, `act_1961_section`, `itr_forms`, `audit_or_declaration_forms`, `worked_example`, `cap_group_id`).
- **Multiple Verifiable Sources:** Include both primary Gazette/Rule citations and e-Filing operational links inside `sources[]`.
- **Zero-PII Rule:** All calculators (`/compare`, `EligibilityItrWizard`, `PublicCalculatorsStrip`, `BusinessEntityCalculators`, `/saved`) run 100% client-side with zero PII persistence.
