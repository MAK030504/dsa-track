import { assertOrganizerOrCron } from "@/lib/organizer";
import { assertSameOriginMutation } from "@/lib/request-guard";
import { syncAllApproved, syncParticipant } from "@/lib/sync";

export async function POST(request: Request) {
  const blocked = await assertSameOriginMutation();
  if (blocked) return blocked;

  const auth = await assertOrganizerOrCron(request.headers.get("authorization"));
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const participantId = url.searchParams.get("participantId");

  if (participantId) {
    const result = await syncParticipant(participantId);
    if (result.error && result.discovered === 0) {
      return Response.json({ error: result.error, result }, { status: 502 });
    }
    return Response.json({
      summary: `Synced ${result.displayName}: ${result.discovered} problems (${result.created} new).`,
      result,
    });
  }

  const { results } = await syncAllApproved();
  const created = results.reduce((s, r) => s + r.created, 0);
  const errors = results.filter((r) => r.error).length;
  return Response.json({
    summary: `Synced ${results.length} participants · ${created} new problems · ${errors} errors.`,
    results,
  });
}