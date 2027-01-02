# TaxBreaks.in — Architecture Map

Quick map so an AI coding agent can navigate without a full code scan. Read `AGENTS.md` → `docs/working.md` first.

## Stack

- **Next.js 16.5 (App Router, Turbopack)**, React 19.3, TypeScript strict, Tailwind CSS v4, `@fontsource-variable/inter` + `@fontsource-variable/newsreader`, `lucide-react`, `js-yaml`, `zod`, `ai` (optional AI Gateway), `unpdf`, `@vercel/blob` (optional).
- **Content-as-code:** YAML under `content/` compiled by `scripts/build-index.ts` into static JSON/Markdown/ICS and Claude/ChatGPT/Gemini skill bundles under `public/`.
- **Supabase** (reminder storage, service-role key server-side only), **Resend** (double-opt-in emails), **GitHub** (optional mistake-report triage).
- Vitest + Testing Library (`src/lib/*.test.ts`, `packages/tax-engine/test/`).

## Folder Map

| Path | What lives there |
|------|------------------|
| `next.config.mjs` | Security headers (HSTS, CSP, Permissions-Policy `camera=(), microphone=(), geolocation=()`), static asset cache headers, `/breaks/:slug.md` rewrite |
| `src/lib/site-url.ts` | `getSiteUrl()` (canonical origin from `NEXT_PUBLIC_SITE_URL` → Vercel vars → localhost), `getTodayIstIso()`, `containsSensitiveIdPattern()` (PAN/Aadhaar) |
| `src/app/page.tsx`, `/all`, `/breaks/[slug]`, `/breaks/[slug]/md` | Directory home, full list, break detail + Markdown export |
| `src/app/compare`, `/comparator`, `/crosswalk`, `/calendar`, `/calendar.ics`, `/deadlines/[slug]` | Regime comparer, 1961 ↔ 2025 crosswalk, statutory calendar + ICS |
| `src/app/skills`, `/agent`, `/tools`, `/topics/[slug]`, `/for/[slug]`, `/entities/[slug]` | AI skills library, agent pages, calculators, taxonomy routes |
| `src/app/saved`, `/sources`, `/updates`, `/changes`, `/how-we-list`, `/support`, `/disclaimer`, `/privacy`, `/terms` | Bookmarks (local), source transparency, update log, policies |
| `src/app/api/v1/reminders*` | Signup, HMAC double-opt-in confirm, unsubscribe |
| `src/app/api/v1/cron/*` | `send-reminders`, `sync-sources`, `weekly-digest` — bearer-protected by `CRON_SECRET` |
| `src/app/api/v1/reports` | Mistake triage → GitHub (rejects PAN/Aadhaar) |
| `src/app/api/v1/updates`, `/robots.ts`, `/sitemap.ts`, `/opengraph-image.tsx` | Feeds and SEO endpoints |
| `src/lib/` | `content.ts`, `schemas.ts` (`TaxBreakYamlSchema`), `skills.ts`, `rate-limit.ts`, `security.test.ts`, `notifications.ts`, `rss-sync.ts`, `calendar-sync.ts`, `legal-analyzer.ts`, `tokens.ts`, `storage.ts`, `zip.ts`, `metadata.ts` |
| `packages/tax-engine/src/`, `test/` | Deterministic TS tax engine (slabs, Rule 279 HRA, layoff, CG, presumptive, residency, 80GG, ITR recommendation), fuzz/golden tests |
| `content/` | Authored YAML: `breaks/`, `myths/`, `updates/`, `calendar-2026-27.yaml`, `cap-groups.yaml` |
| `scripts/` | `build-index.ts`, `sync-official-feeds.ts`, `verify-links.ts`, `tax-cli.ts` |
| `.agents/skills/`, `.claude-plugin/`, `.codex-plugin/`, `supabase/migrations/` | 16 modular skills, plugin manifests, reminder schema |
| `public/` | `breaks.json`, `breaks.md`, `updates.json`, `skills.json`, `skills/*.zip`, `.ics`, `llms.txt`, `llms-full.txt` |
| `docs/`, `AUDIT_REPORT.md`, `DESIGN.md` | Handoff docs, 2026-12-19 audit findings, visual design spec |
| `.codebase-index/` | Pre-built routes/pages/lib/components indexes — read before exploring |

## Data & Auth Flow

1. `content/breaks/*.yaml` → `TaxBreakYamlSchema` validation → `npm run build:index` → static JSON/MD/ICS/skill bundles in `public/` consumed by server pages and `/api/v1/*`.
2. Reminder signup stores email in Supabase (service-role key server-side only), sends HMAC-signed double-opt-in link via Resend; confirm/unsubscribe verify tokens with `REMINDER_TOKEN_SECRET`.
3. Cron endpoints (`/api/v1/cron/*`) require `Authorization: Bearer <CRON_SECRET>`.
4. Mistake reports pass `containsSensitiveIdPattern()` (PAN/Aadhaar rejection) and rate limiting before GitHub triage.
5. `getSiteUrl()` controls canonical origin in metadata, sitemap, and reminder links; no hardcoded unowned domain.

## Branding Touchpoints

- `README.md`, `DESIGN.md`, `src/app/layout.tsx` + `src/lib/metadata.ts` — warm parchment foundation, Newsreader display serif, Inter UI sans, vermilion accent, print-optimized A4 layout.
- `src/app/opengraph-image.tsx`, `/disclaimer`, `/terms`, `/how-we-list`, `public/llms.txt`, skill bundles.

## Commands

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run build:index
npm run tax:cli -- self-test
npm run sync:feeds
npm run verify:links
```
