import { assertOrganizer } from "@/lib/organizer";
import { listParticipants, listSyncLogs } from "@/lib/store";

export async function GET() {
  const auth = await assertOrganizer();
  if (!auth.ok) return auth.response;

  const [participants, rawLogs] = await Promise.all([
    listParticipants(),
    listSyncLogs(30),
  ]);

  const logs = rawLogs.map((log) => ({
    id: log.id,
    status: log.status,
    repositoryUrl: log.repositoryUrl ?? null,
    problemsDiscovered: log.problemsDiscovered,
    errorMessage: log.errorMessage ?? null,
    startedAt:
      typeof log.startedAt === "string"
        ? log.startedAt
        : log.startedAt.toISOString(),
  }));

  return Response.json({ participants, logs });
}