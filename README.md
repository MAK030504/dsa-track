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
- **Database:** PostgreSQL (Drizzle ORM) — [Neon](https://neon.tech) recommended
- **Hosting:** [Vercel](https://vercel.com) (Next.js)
- **Automation:** GitHub Actions workflow in `.github/workflows/sync-leaderboard.yml`

> Postgres works on Neon, Supabase, Render, or any managed Postgres; see `docs/neon-phase1.md` and `docs/vercel-phase2.md`.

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
| `ORGANIZER_EMAILS` | Comma-separated emails allowed to sign in at `/admin` |
| `ORGANIZER_SECRET` | Shared organizer password for `/admin` sign-in (Vercel / production) |
| `ORGANIZER_SESSION_SECRET` | Optional cookie signing key (defaults to `SYNC_CRON_SECRET`) |
| `SYNC_CRON_SECRET` | Bearer token for GitHub Actions / cron POSTs to `/api/sync` |
| `LEAGUE_WEEK_STARTS_ON` | Optional `date-fns` week start (default Monday = `1`) |

## Deployment (Neon + Vercel)

1. **Database:** Create Neon Postgres, run `npm run db:migrate` once (`docs/neon-phase1.md`).
2. **App:** Import the GitHub repo on Vercel; set `DATABASE_URL` (pooled), `SYNC_CRON_SECRET`, `ORGANIZER_EMAILS`, optional `GITHUB_TOKEN` (`docs/vercel-phase2.md`).
3. **Cron:** GitHub repo secrets `LEAGUE_SYNC_URL` (`https://<app>/api/sync`) and `SYNC_CRON_SECRET`.
4. **Admin:** Sign in at `/admin` with an `ORGANIZER_EMAILS` address and `ORGANIZER_SECRET`.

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