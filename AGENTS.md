# AGENTS.md — TaxBreaks.in (Tax Atlas India)

This file is read automatically by compatible LLM/IDE agents at the start of every session.

## Standard Read Order (enforce in every session)

1. `AGENTS.md` — rules + product identity (this file)
2. `docs/working.md` — current state, how to run, honesty rules, pending
3. `docs/architecture.md` — stack, route/API map, auth/secrets, branding touchpoints, commands
4. `docs/pain-points-and-launch.md` + `docs/brand-name-search.md` — launch context and name/domain risk

## Product Identity

- **TaxBreaks.in (Tax Atlas India)** — open, source-linked directory of **412 Indian income tax breaks** for Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027), mapped between the **Income-tax Act, 2025** and the **1961 Act**. Includes Old vs. New regime comparator, statutory-deadline calendar (`.ics`), myth buster, saved breaks, reminder signup, mistake reporting, a deterministic public tax engine (`packages/tax-engine`), and AI-ready skills/CLI bundles.
- **Repo:** `taxbreaks-in` (branch `main`); canonical origin resolved by `src/lib/site-url.ts` from `NEXT_PUBLIC_SITE_URL` / Vercel host, defaulting to localhost.

## Honesty Rules (critical)

- **Information only, not tax or legal advice** (README + `/disclaimer`, `/terms`). Never present content as professional tax/legal advice or guarantee accuracy against future amendments.
- **No false CBDT sync claims.** Official RSS feeds returned HTTP 403 in auditing; do not reintroduce "Synced daily with CBDT" or "auto-synced with CBDT" / fake "Synced · date" badges. See `AUDIT_REPORT.md` (2026-12-19).
- **No fabricated verification dates** or unverified official-source claims; every break should carry real `content/breaks/*.yaml` sources and `last_verified` only when genuinely verified.
- **PII protection:** reject PAN and formatted Aadhaar patterns in public triage reports (`src/lib/site-url.ts` `containsSensitiveIdPattern`); never log raw user identifiers.
- **Secrets:** server-only (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `REMINDER_TOKEN_SECRET`, `CRON_SECRET`, `GITHUB_TOKEN`, `BLOB_READ_WRITE_TOKEN`, `AI_GATEWAY_API_KEY`); never put secrets in `NEXT_PUBLIC_*`.

## Core Rules

- TypeScript strict; Next.js 16 App Router (read `node_modules/next/dist/docs/` before writing Next.js code).
- Content lives in `content/breaks/*.yaml` and must validate against `src/lib/schemas.ts` (`TaxBreakYamlSchema`); run `npm run build:index` after editing content to sync static exports (`breaks.json`, `breaks.md`, `llms.txt`, skill `.zip` bundles).
- Keep `next.config.mjs` security headers and CSP intact; mail/cron routes must verify HMAC tokens / `CRON_SECRET` with timing-safe comparison.
- Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before committing.

## Kept Auto-Generated Blocks

The `nextjs-agent-rules` / `nextjs-agent-upgrade` and `.codebase-index/` blocks below are maintained by `next dev` — preserve them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## Codebase Index (.codebase-index/)
Pre-built index files are in `.codebase-index/`. Read these FIRST before exploring the codebase:
- `.codebase-index/routes.md` -- API routes & HTTP methods
- `.codebase-index/pages.md` -- Page tree & rendering strategies
- `.codebase-index/lib.md` -- Utility functions & exports
- `.codebase-index/components.md` -- Component index & props
