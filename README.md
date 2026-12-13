# TaxBreaks.in (Tax Atlas India)

Open, source-linked directory of **412** Indian income tax breaks for Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027), built for tax practitioners, business owners, and individual taxpayers.

Every break is mapped between the **Income-tax Act, 2025** and the **1961 Act**, with an Old vs. New regime estimator, statutory-deadline calendar, myth-busting FAQ, and AI-ready machine-readable exports.

## What's inside

- **Tax-break directory** — deductions, exemptions, and business reliefs across individuals, MSMEs, LLPs, and companies (`/breaks/[slug]`, `/all`)
- **Regime comparator** — Old vs. New regime side-by-side (`/compare`, `/comparator`)
- **1961 ↔ 2025 Act crosswalk** — section mapping between the two Acts
- **Statutory calendar** — FY 2026–27 deadlines with `.ics` export (`/calendar`)
- **Myth buster & FAQ** — common misconceptions answered
- **Saved breaks** — bookmark breaks locally (`/saved`)
- **Reminder signup** — email reminders with double-opt-in (Supabase + Resend)
- **Mistake reporting** — triage reports to GitHub
- **Public tax engine** (`packages/tax-engine`) — Sec 80GG deduction, residency status (Sec 6), advance-tax schedule, ITR/form recommendation, presumptive taxation, HRA, capital gains
- **AI Tax Copilot & Skills Library (`/skills`, `/agent`)** — 16 modular calculation, layoff/severance & OPC/startup skills + 412 provision micro-skills exported as **Claude `.zip` skill bundles**, **ChatGPT/Gemini system instructions**, and **local TypeScript CLI plugins** (`.claude-plugin`, `.codex-plugin`, `install.sh` / `install.ps1`)
- **Print-optimized** — A4 portrait letterhead layout for breaks and reports

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router), React 19, TypeScript — dev via Turbopack
- Tailwind CSS v4
- [Vitest](https://vitest.dev/) — unit tests
- [Zod](https://zod.dev/) — runtime validation
- Supabase — reminder storage & double-opt-in tokens
- Resend — email delivery
- Content authored in YAML under `content/`, built into JSON/Markdown/ICS static assets

## Project structure

```
tax-atlas-india/
├── .agents/skills/          # 16 modular Indian Tax Year 2026-27 SKILL.md workflows + references + assets
├── .claude-plugin/          # Claude Code plugin & marketplace manifests
├── .codex-plugin/           # OpenAI Codex plugin manifest
├── content/                 # Authored content (YAML)
│   ├── breaks/              # Tax breaks, grouped by category (12 files)
│   ├── myths/               # Tax myths & misconceptions
│   ├── updates/             # Official updates / changes
│   ├── calendar-2026-27.yaml
│   └── cap-groups.yaml
├── packages/tax-engine/     # Deterministic TS engine, PII/year validator & fuzz/golden tests
│   ├── src/                 # slabs, Rule 279 HRA, layoff, CG, presumptive, residency, 80GG, ITR
│   └── test/
├── src/
│   ├── app/                 # Next.js App Router pages & API routes (/skills, /agent, /compare...)
│   ├── components/          # UI components
│   └── lib/                 # content loaders, formatters, schemas, skills, zip builder, storage
├── scripts/                 # build-index, tax-cli, sync-official-feeds, verify-links
├── supabase/migrations/
├── public/                  # breaks.json, breaks.md, updates.json, skills.json, skills/*.zip, .ics, llms.txt
└── next.config.mjs
```

## API routes

| Method | Route | Purpose |
|--------|-------|---------|
| GET,POST | `/api/v1/cron/send-reminders` | Scheduled reminder dispatch (cron-protected) |
| GET | `/api/v1/reminders/confirm` | Double-opt-in confirmation |
| POST | `/api/v1/reminders` | Sign up for reminders |
| GET,POST | `/api/v1/reminders/unsubscribe` | Unsubscribe |
| POST | `/api/v1/reports` | Submit a mistake report (GitHub triage) |
| GET | `/breaks/[slug]/md` | Markdown export of a break |

## Getting started

```bash
# install dependencies
npm install

# copy env vars and fill in secrets (Supabase, Resend, cron secret)
cp .env.example .env.local

# run dev server (Turbopack)
npm run dev

# typecheck
npm run typecheck

# lint
npm run lint

# run tests
npm run test

# production build (runs index build first)
npm run build

# start production server
npm run start
```

### One-off scripts

```bash
npm run build:index    # rebuild static JSON/MD/ICS + Claude .zip skill bundles
npm run tax:cli -- self-test  # run local deterministic CLI engine (rejects PAN/TAN/Aadhaar/bad years)
npm run sync:feeds     # sync official statutory feeds
npm run verify:links   # verify external links
```

## Environment variables

See `.env.example`. Required at minimum:

- `NEXT_PUBLIC_SITE_URL` — canonical origin (used for sitemap, reminder links)
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — reminder storage
- `RESEND_API_KEY` / `RESEND_FROM_EMAIL` — email delivery
- `REMINDER_TOKEN_SECRET` — HMAC secret for double-opt-in/unsubscribe tokens (32+ random bytes)
- `CRON_SECRET` — bearer secret protecting `/api/v1/cron/send-reminders`
- `GITHUB_REPO` / `GITHUB_TOKEN` — optional, for mistake-report triage

## Content model

Breaks live in `content/breaks/*.yaml` and are validated against `src/lib/schemas.ts` (`TaxBreakYamlSchema`). Each break carries its section references under both the 2025 Act and the 1961 Act, eligibility notes, regime applicability, caps, and sources.

Re-run `npm run build:index` after editing content so static exports (`breaks.json`, `breaks.md`, `llms.txt`) stay in sync.

## Design

See `DESIGN.md` — warm parchment foundation, Newsreader display serif, Inter UI sans, vermilion primary accent, print-optimized A4 layout.

## License

MIT License — see [LICENSE](LICENSE). Information only, not tax or legal advice.
