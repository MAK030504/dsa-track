# Microsoft Club GIKI — DSA Practice League

Automated competitive programming practice tracker for the Microsoft Club at GIKI. Participants solve NeetCode problems, sync accepted solutions to a **public GitHub repository**, and the platform updates leaderboards without manual daily reporting.

**Guiding principle:** Practise on NeetCode. Build your portfolio on GitHub. Compete on the league leaderboard.

## Features (MVP)

- Participant registration with GIKI email and public repo validation
- GitHub API repository scanning (official NeetCode folder layout + common variants)
- NeetCode 150 slug/difficulty catalog with unmatched-problem flagging
- Scoring: Easy 1 · Medium 3 · Hard 5 (unique problems only)
- Overall, weekly (PKT), and problem-count leaderboards with tie-breakers
- Participant profiles with problem history
- Organizer dashboard (approve/suspend, sync logs, manual full sync)
- Scheduled sync via GitHub Actions → hosted `/api/sync` endpoint

## Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind, shadcn/ui
- **Database:** PostgreSQL (Drizzle ORM). Published Cursor apps provision Postgres via `cursor-app.json`.
- **Automation:** GitHub Actions workflow in `.github/workflows/sync-leaderboard.yml`

> The original proposal referenced Supabase; this implementation uses PostgreSQL directly (compatible with Supabase Postgres, Neon, or Cursor-hosted Postgres) while keeping the same schema entities from the spec.

## Local development

```bash
npm install
cp .env.example .env.local   # optional for local Postgres / tokens
npm run db:migrate           # requires DATABASE_URL
npm run dev
```

Open `http://127.0.0.1:4317`.

Without `DATABASE_URL`, the app runs in **sample data mode** with a demo participant so you can explore the UI.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `GITHUB_TOKEN` | Optional PAT for higher GitHub API rate limits (server-only) |
| `ORGANIZER_EMAILS` | Comma-separated organizer emails for the dashboard (Cursor sign-in) |
| `SYNC_CRON_SECRET` | Bearer token for GitHub Actions / cron POSTs to `/api/sync` |
| `LEAGUE_WEEK_STARTS_ON` | Optional `date-fns` week start (default Monday = `1`) |

## Deployment (Cursor Grok Build)

1. Publish the app (Postgres is provisioned automatically).
2. Run migrations once against the hosted database (from a machine with `DATABASE_URL`, or your CI):

   ```bash
   npm run db:migrate
   ```

3. Bind app secrets: `ORGANIZER_EMAILS`, `SYNC_CRON_SECRET`, and optionally `GITHUB_TOKEN`.
4. Set GitHub repository secrets `LEAGUE_SYNC_URL` (your `/api/sync` URL) and `SYNC_CRON_SECRET`.

## Participant onboarding

Share `/guide` and `/register` with participants. They must:

1. Enable NeetCode GitHub sync (accepted-only recommended).
2. Keep the generated repository **public**.
3. Register with `@giki.edu.pk` email and the repo URL.

Organizers approve entries at `/admin`, then sync runs on the schedule or manually.

## Project structure

```
src/
  app/              # Routes (leaderboard, register, profiles, admin, API)
  components/       # UI
  data/             # NeetCode catalog JSON
  db/               # Drizzle schema
  lib/              # GitHub client, parser, scoring, sync engine
migrations/         # SQL migrations
.github/workflows/  # Scheduled sync trigger
```

## Roadmap (post-MVP)

- January competition windows and contest-specific boards
- Weekly recommended problem sets in the UI
- Stronger anti-tamper heuristics and organizer review queues
- Deeper NeetCode metadata validation after pilot feedback

## License

MIT — Microsoft Club GIKI student project.