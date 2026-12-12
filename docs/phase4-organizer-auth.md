# Phase 4 — Organizer authentication (Vercel)

Club leads sign in at **`/admin`** without Cursor.

## How it works

1. Email must appear in **`ORGANIZER_EMAILS`** (comma-separated, lowercase on server).
2. Password must match **`ORGANIZER_SECRET`** (shared club password, min 8 characters).
3. On success, an **httpOnly** session cookie is set (7 days). Sign out clears it.
4. **Cursor identity** still works locally when `ORGANIZER_SECRET` is unset and the dev identity shim is active.

Cron sync is unchanged: `Authorization: Bearer <SYNC_CRON_SECRET>` on `POST /api/sync`.

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `ORGANIZER_EMAILS` | Yes | Who may sign in |
| `ORGANIZER_SECRET` | Yes on Vercel | Distribute to organizers securely (1Password, etc.) |
| `ORGANIZER_SESSION_SECRET` | No | Cookie HMAC key; defaults to `SYNC_CRON_SECRET` |

## Vercel

Add **`ORGANIZER_SECRET`** in project settings, then redeploy. Share the password with organizers out of band.

## Security notes

- Use a long random `ORGANIZER_SECRET`; rotate if leaked.
- Prefer individual emails in `ORGANIZER_EMAILS` only for current club leads.
- For stricter auth later, replace this with Google/Microsoft OAuth restricted to `@giki.edu.pk`.