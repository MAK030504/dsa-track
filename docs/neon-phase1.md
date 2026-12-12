# Phase 1 — Neon database (completed)

## Project

| Field | Value |
| --- | --- |
| **Name** | `giki-dsa-practice-league` |
| **Project ID** | `rapid-mountain-95438375` |
| **Region** | `aws-us-east-1` |
| **Postgres** | 16 |
| **Database** | `neondb` |
| **Console** | https://console.neon.tech/app/projects/rapid-mountain-95438375 |

## Schema

Migration `migrations/001_initial.sql` was applied. Public tables:

- `participants`
- `problems`
- `participant_problems`
- `sync_logs`
- `score_snapshots`
- `sync_metadata`

## Connection strings

Use the **pooled** connection string (host contains `-pooler`) for Vercel and local Next.js.

Copy from: Neon console → **Connect** → **Pooled connection**.

Local file (gitignored): `.env.local` with `DATABASE_URL` and a generated `SYNC_CRON_SECRET`.

## Re-run migrations locally

```bash
npm install
# PowerShell
$env:DATABASE_URL="<pooled-url-from-neon>"
npm run db:migrate
```

`CREATE TABLE IF NOT EXISTS` makes re-runs safe; enum types already exist after the first apply.

## Vercel (Phase 2)

Set the same **pooled** `DATABASE_URL` in Vercel → Settings → Environment Variables.

Also set `SYNC_CRON_SECRET` (match GitHub Actions secret) and optionally `GITHUB_TOKEN`, `ORGANIZER_EMAILS`.