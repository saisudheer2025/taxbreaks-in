# TaxBreaks.in — Pain Points & Launch Context

**Status (2 Jan 2027):** public open-reference directory of 412 Indian income tax breaks for Tax Year 2026–27. MIT licensed; information only, not tax/legal advice.

## Pain Points Addressed

- **Fragmented statutory sources:** breaks scattered across the Income-tax Act, 2025, the 1961 Act, rules, notifications, and circulars → one source-linked directory with a 1961 ↔ 2025 crosswalk.
- **Regime confusion:** Old vs. New regime eligibility/caps clarified side-by-side (`/compare`, `/comparator`).
- **Missed deadlines:** FY 2026–27 statutory calendar with `.ics` export and email reminders (double opt-in).
- **Myths and misinformation:** myth-busting FAQ and transparent source/how-we-list methodology.
- **Reusable machine-readable data:** JSON/Markdown exports, `llms.txt`, deterministic tax engine, and 16 modular skills + 412 provision micro-skills for AI tools.

## Honesty & Launch Boundaries

- **Not tax or legal advice** — `/disclaimer` and `/terms` must remain prominent; encourage professional review for filings.
- **No false CBDT sync claims** — official RSS sources returned 403 during audit; `sync:feeds` is best-effort, and no page may claim "Synced daily with CBDT" or show a fabricated sync date (see `AUDIT_REPORT.md`).
- **No fabricated verification dates** — show "Verified {date}" only when `last_verified` exists in content YAML.
- **PII safety** — reject PAN and formatted Aadhaar in public mistake reports.
- **Secrets & deploy** — server-only env vars, cron bearer protection, HMAC double-opt-in tokens, canonical origin from `NEXT_PUBLIC_SITE_URL` / Vercel host.
- **Build gate** — `npm run build:index && next build`, `npm run typecheck`, `npm run lint`, `npm test` green before publishing.

## Pre-Launch / Ongoing Checks

- Run `npm run verify:links` and check statutory amendments affecting TY 2026–27 before each content release.
- Confirm `NEXT_PUBLIC_SITE_URL` matches the deployed host so reminder links and sitemap are valid.
