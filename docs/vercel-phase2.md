# Phase 2 — Deploy on Vercel

**Live production:** https://dsa.mlsaclubgiki.tech (also https://dsa-track-nine.vercel.app)  
**Vercel project:** `dsa-track` (`prj_QlhMFBBrKRdaycowJIOVDLNheCTI`) on team **mustafa-avais-kamals-projects**

Production build verified locally (`npm run build`). Env vars are set on Vercel; GitHub Actions secrets `LEAGUE_SYNC_URL` and `SYNC_CRON_SECRET` are configured (Phase 3).

## 1. Push latest code

Repo: **https://github.com/MAK030504/dsa-track**

```bash
git push github main
```

## 2. Import in Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import **MAK030504/dsa-track**.
2. Framework preset: **Next.js** (auto-detected).
3. Build command: `npm run build` (default).
4. Install command: `npm install` (default).
5. Do **not** deploy until env vars below are set (or add them before the first production deploy).

## 3. Environment variables

Vercel project → **Settings** → **Environment Variables**. Add for **Production** (and Preview if you want):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** connection string (`-pooler` in host). Same as `.env.local`. |
| `SYNC_CRON_SECRET` | Same random string as in `.env.local` |
| `ORGANIZER_EMAILS` | `you@giki.edu.pk,coorganizer@giki.edu.pk` |
| `GITHUB_TOKEN` | Optional GitHub PAT (`public_repo` read) for sync rate limits |

Redeploy after changing env vars.

## 4. Smoke test

1. Open `https://<your-project>.vercel.app` — no “sample data” banner if `DATABASE_URL` is set.
2. Open `/register` and submit a test (or check leaderboard loads).
3. `/admin` will **not** work for organizers until Phase 4 (non-Cursor auth). Sync via cron still works.

## 5. Phase 3 — GitHub Actions sync

After you have the Vercel URL:

**GitHub** → **MAK030504/dsa-track** → **Settings** → **Secrets and variables** → **Actions**:

| Secret | Value |
| --- | --- |
| `LEAGUE_SYNC_URL` | `https://<your-project>.vercel.app/api/sync` |
| `SYNC_CRON_SECRET` | Same as Vercel `SYNC_CRON_SECRET` |

Run workflow **Sync DSA Practice League** manually once.

## Optional: Vercel CLI

```bash
npx vercel login
npx vercel link
npx vercel env pull .env.vercel.local
npx vercel --prod
```

## Custom domain

Vercel → **Domains** → add your club subdomain (e.g. `dsa.giki.edu.pk`) and follow DNS instructions.