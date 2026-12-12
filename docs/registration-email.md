# Email alerts for new registrations

When someone registers, organizers in **`ORGANIZER_EMAILS`** get an email (if Resend is configured).

## 1. Create a Resend account

1. Go to [resend.com](https://resend.com) and sign up.
2. **API Keys** → create a key → copy it.

## 2. Vercel environment variables

Project **dsa-track** → **Settings** → **Environment Variables** → **Production**:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | Your Resend API key |
| `ORGANIZER_EMAILS` | Already set — comma-separated inboxes that receive alerts |
| `REGISTRATION_NOTIFY_FROM` | See below |

### `REGISTRATION_NOTIFY_FROM`

**Without your own domain (quick test):**

```
DSA Practice League <onboarding@resend.dev>
```

Resend only allows `onboarding@resend.dev` to send to **the same email address as your Resend account** until you verify a domain. Use that for testing, with `ORGANIZER_EMAILS` matching your Resend login email.

**With a custom domain (recommended for production):**

1. Resend → **Domains** → add e.g. `mlsaclubgiki.tech` (or a subdomain like `notify.mlsaclubgiki.tech`).
2. Add the DNS records Resend shows (often on the same DNS as Vercel/Namify).
3. After verified:

```
MS Club DSA League <notify@mlsaclubgiki.tech>
```

Set `REGISTRATION_NOTIFY_FROM` to that address.

## 3. Redeploy

Redeploy production after adding env vars (or push a commit).

## 4. Test

Submit a test registration on `/register`. You should receive:

- **Subject:** `New DSA League registration: <display name>`
- Body with email, WhatsApp, GitHub, repo link, and **Open admin** link.

If nothing arrives, check Vercel **Runtime Logs** for `registration notification failed`.

## Optional

- Discord instead of or in addition to email: `REGISTRATION_DISCORD_WEBHOOK_URL` (see `.env.example`).