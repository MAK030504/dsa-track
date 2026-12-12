import { z } from "zod";
import {
  createOrganizerSessionToken,
  organizerPasswordConfigured,
  setOrganizerSessionCookie,
  verifyOrganizerPassword,
} from "@/lib/organizer-session";
import { assertSameOriginMutation } from "@/lib/request-guard";

const schema = z.object({
  email: z.string().email().max(200),
  secret: z.string().min(8).max(256),
});

function organizerEmails(): Set<string> {
  const raw = process.env.ORGANIZER_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function POST(request: Request) {
  const blocked = await assertSameOriginMutation();
  if (blocked) return blocked;

  if (!organizerPasswordConfigured()) {
    return Response.json(
      {
        error:
          "Organizer login is not configured. Set ORGANIZER_SECRET on the server.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const allowed = organizerEmails();
  if (allowed.size === 0 || !allowed.has(email)) {
    return Response.json({ error: "Invalid email or secret." }, { status: 401 });
  }

  if (!verifyOrganizerPassword(parsed.data.secret)) {
    return Response.json({ error: "Invalid email or secret." }, { status: 401 });
  }

  const token = createOrganizerSessionToken(email);
  await setOrganizerSessionCookie(token);

  return Response.json({ ok: true, email });
}