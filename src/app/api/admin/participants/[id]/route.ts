import { z } from "zod";
import { assertOrganizer } from "@/lib/organizer";
import { assertSameOriginMutation } from "@/lib/request-guard";
import { updateParticipantStatus } from "@/lib/store";

const schema = z.object({
  status: z.enum(["pending", "approved", "rejected", "suspended"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const blocked = await assertSameOriginMutation();
  if (blocked) return blocked;

  const auth = await assertOrganizer();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid status." }, { status: 400 });
  }

  const updated = await updateParticipantStatus(id, parsed.data.status);
  if (!updated) {
    return Response.json({ error: "Participant not found." }, { status: 404 });
  }

  return Response.json({ participant: updated });
}