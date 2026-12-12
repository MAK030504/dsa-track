import { clearOrganizerSessionCookie } from "@/lib/organizer-session";
import { assertSameOriginMutation } from "@/lib/request-guard";

export async function POST() {
  const blocked = await assertSameOriginMutation();
  if (blocked) return blocked;

  await clearOrganizerSessionCookie();
  return Response.json({ ok: true });
}