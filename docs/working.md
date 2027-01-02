# TaxBreaks.in — Working State

**Product:** TaxBreaks.in (Tax Atlas India) — open, source-linked directory of 412 Indian income tax breaks for TY 2026–27, with 1961 ↔ 2025 Act crosswalk, regime comparator, statutory calendar, tax engine, and AI skills bundles.
**Repo:** `taxbreaks-in` (branch `main`).
**License:** MIT (information only, not tax/legal advice).

## How to Run

```bash
npm install
cp .env.example .env.local   # fill in server secrets
npm run dev                  # Next.js dev with Turbopack
```

Checks:
```bash
npm run typecheck            # tsc --noEmit
npm run lint                 # eslint .
npm test                     # Vitest (12 files / 68 tests passing)
npm run build                # npm run build:index && next build
```

One-off scripts:
```bash
npm run build:index             # rebuild breaks.json, breaks.md, updates.json, skills.json, .ics, .zip bundles
npm run sync:feeds              # sync official statutory feeds (best-effort; feeds may 403)
npm run verify:links            # verify external links
npm run tax:cli -- self-test    # deterministic local tax engine CLI (rejects PAN/TAN/Aadhaar/bad years)
```

## Environment Variables (server-only unless noted)

See `.env.example`: `NEXT_PUBLIC_SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `REMINDER_TOKEN_SECRET` (32+ random bytes), `CRON_SECRET`, `BLOB_READ_WRITE_TOKEN` (Vercel auto-injected), `AI_GATEWAY_API_KEY` / `AI_GATEWAY_MODEL`, `OWNER_ALERT_EMAIL`, `GITHUB_REPO` / `NEXT_PUBLIC_GITHUB_REPO` / `GITHUB_TOKEN`.

Never commit `.env.local` (gitignored); never place secrets in `NEXT_PUBLIC_*`.

## Honesty Rules

- **Information only, not tax/legal advice** — keep `/disclaimer` and `/terms` visible.
- **No CBDT auto-sync claims** — official RSS feeds returned 403; do not reintroduce "Synced daily with CBDT" or "Synced · date" badges (fixed in `AUDIT_REPORT.md`).
- No fabricated `last_verified` dates; only mark verified when a real verification happened.
- Reject PAN / formatted Aadhaar in mistake reports (`containsSensitiveIdPattern`).
- Cron routes require `CRON_SECRET` bearer token; reminder tokens are HMAC-signed with `REMINDER_TOKEN_SECRET`.

## Pending Checklist

- [ ] Keep `content/breaks/*.yaml` sources accurate for TY 2026–27 and re-run `npm run build:index` after every content edit.
- [ ] Re-run `npm run verify:links` and `npm run sync:feeds` when refreshing statutory sources (best-effort; never claim a live sync).
- [ ] Confirm canonical origin (`NEXT_PUBLIC_SITE_URL`) matches the deployed host before publishing reminder emails or sitemap.
- [ ] Keep `npm run build` green before committing.
