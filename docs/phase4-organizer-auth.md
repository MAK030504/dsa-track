# Phase 4 — Organizer authentication

Organizers sign in at **`/admin`** with **Google**. Access is controlled only by **`ORGANIZER_EMAILS`** — any email domain (Gmail, Outlook, `@giki.edu.pk`, etc.).

Participant **registration** still requires `@giki.edu.pk` on `/register`; that rule is separate from admin login.

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `ORGANIZER_EMAILS` | Yes | Comma-separated allowlist, e.g. `lead@gmail.com,vice@outlook.com` |
| `AUTH_SECRET` | Yes | Random string; `openssl rand -base64 32` |
| `AUTH_URL` | Yes (custom domain) | `https://dsa.mlsaclubgiki.tech` on Vercel |
| `AUTH_GOOGLE_ID` | Yes | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Yes | Google OAuth client secret |
| `SYNC_CRON_SECRET` | Yes (cron only) | GitHub Actions → `/api/sync` — not used for human login |

## Google Cloud setup

**Do not choose Internal** unless every organizer has an account on your Google Workspace org. Personal Gmail addresses get `Error 403: org_internal`, and Google **does not let you change Internal → External** on the same app. Create a **new Cloud project** with **External** (or use **Personal** mode for a single organizer only).

1. [Google Cloud Console](https://console.cloud.google.com/) → create a **new project** (e.g. `giki-dsa-league`) → **Google Auth platform** (or **APIs & Services → OAuth consent screen**).
2. **Audience** → User type **External** → add **Test users** (each organizer Gmail).
3. **Branding** (or app profile): set **Application home page** to `https://dsa.mlsaclubgiki.tech`, **Privacy policy** to `https://dsa.mlsaclubgiki.tech/privacy`, **Terms of service** to `https://dsa.mlsaclubgiki.tech/terms`.
4. **Clients** → create **OAuth client ID** (Web) → set origins + redirect URIs below.
5. Put the new **Client ID** and **secret** in Vercel as `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`, then redeploy.

Legacy navigation:

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → **Credentials**.
2. **Create OAuth client** → Web application.
3. **Authorized JavaScript origins**
   - `https://dsa.mlsaclubgiki.tech`
   - `http://127.0.0.1:4317` (local)
4. **Authorized redirect URIs**
   - `https://dsa.mlsaclubgiki.tech/api/auth/callback/google`
   - `http://127.0.0.1:4317/api/auth/callback/google`
5. Copy **Client ID** and **Client secret** into Vercel as `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

Add `AUTH_SECRET` on Vercel as well, then **redeploy**.

## Local development

```bash
# .env.local
AUTH_SECRET=<random>
AUTH_GOOGLE_ID=<from-google-console>
AUTH_GOOGLE_SECRET=<from-google-console>
ORGANIZER_EMAILS=you@gmail.com
```

Without Google env vars, **Cursor dev identity** can still grant `/admin` when the simulated email is in `ORGANIZER_EMAILS`.

## Add or remove organizers

Update **`ORGANIZER_EMAILS`** on Vercel (or `.env.local`) and redeploy if needed. No password to share.