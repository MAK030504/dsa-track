import { headers } from "next/headers";
import { auth } from "@/auth";
import { getIdentity } from "../../cursor/identity";
import { organizerEmailAllowlist } from "./organizer-allowlist";

export async function getViewerEmail(): Promise<string | null> {
  const session = await auth();
  const oauthEmail = session?.user?.email?.trim().toLowerCase();
  if (oauthEmail) return oauthEmail;

  const h = await headers();
  const identity = await getIdentity({ headers: h });
  if (!identity.verified) return null;
  return identity.email?.toLowerCase() || null;
}

export async function isOrganizer(): Promise<boolean> {
  const email = await getViewerEmail();
  if (!email) return false;
  const allowed = organizerEmailAllowlist();
  if (allowed.size === 0) return false;
  return allowed.has(email);
}

export function validateCronSecret(authHeader: string | null): boolean {
  const secret = process.env.SYNC_CRON_SECRET;
  if (!secret) return false;
  if (!authHeader?.startsWith("Bearer ")) return false;
  return authHeader.slice(7) === secret;
}

export async function assertOrganizerOrCron(
  authHeader: string | null,
): Promise<{ ok: true } | { ok: false; response: Response }> {
  if (validateCronSecret(authHeader)) return { ok: true };
  const organizer = await isOrganizer();
  if (organizer) return { ok: true };
  return {
    ok: false,
    response: new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    }),
  };
}

export async function assertOrganizer(): Promise<
  { ok: true } | { ok: false; response: Response }
> {
  if (await isOrganizer()) return { ok: true };
  return {
    ok: false,
    response: new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    }),
  };
}