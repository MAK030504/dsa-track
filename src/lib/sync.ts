import { resolveProblemFromPath } from "@/lib/catalog";
import { listRepositorySolutionPaths } from "@/lib/github";
import {
  appendSyncLog,
  ensureProblemsCatalog,
  getParticipant,
  listParticipants,
  recordScoreSnapshot,
  setGlobalSync,
  touchParticipantSync,
  upsertParticipantProblem,
  upsertProblemFromSlug,
} from "@/lib/store";

export interface SyncResult {
  participantId: string;
  displayName: string;
  discovered: number;
  created: number;
  error?: string;
}

export async function syncParticipant(participantId: string): Promise<SyncResult> {
  await ensureProblemsCatalog();
  const participant = await getParticipant(participantId);
  if (!participant) {
    return {
      participantId,
      displayName: "Unknown",
      discovered: 0,
      created: 0,
      error: "Participant not found",
    };
  }

  if (participant.registrationStatus !== "approved") {
    return {
      participantId,
      displayName: participant.displayName,
      discovered: 0,
      created: 0,
      error: "Participant is not approved",
    };
  }

  const startedAt = new Date();
  const logId = await appendSyncLog({
    participantId,
    repositoryUrl: participant.repositoryUrl,
    startedAt,
    completedAt: null,
    status: "running",
    problemsDiscovered: 0,
    errorMessage: null,
  });

  const { paths, error } = await listRepositorySolutionPaths(
    participant.repositoryUrl,
  );

  if (error && paths.length === 0) {
    await appendSyncLog({
      participantId,
      repositoryUrl: participant.repositoryUrl,
      startedAt,
      completedAt: new Date(),
      status: "error",
      problemsDiscovered: 0,
      errorMessage: error,
    });
    return {
      participantId,
      displayName: participant.displayName,
      discovered: 0,
      created: 0,
      error,
    };
  }

  const slugToPath = new Map<string, string>();
  for (const path of paths) {
    const resolved = resolveProblemFromPath(path);
    if (resolved.slug === "unknown") continue;
    if (!slugToPath.has(resolved.slug)) {
      slugToPath.set(resolved.slug, path);
    }
  }

  let created = 0;
  const now = new Date();
  for (const [slug, path] of slugToPath) {
    const resolved = resolveProblemFromPath(path);
    const problem = await upsertProblemFromSlug(
      slug,
      resolved.name,
      resolved.difficulty,
    );
    const result = await upsertParticipantProblem({
      participantId,
      problemId: problem.id,
      repositoryPath: path,
      detectedAt: now,
    });
    if (result.created) created++;
  }

  await touchParticipantSync(participantId);
  await recordScoreSnapshot(participantId);

  await appendSyncLog({
    participantId,
    repositoryUrl: participant.repositoryUrl,
    startedAt,
    completedAt: new Date(),
    status: "success",
    problemsDiscovered: slugToPath.size,
    errorMessage: error ?? null,
  });

  void logId;

  return {
    participantId,
    displayName: participant.displayName,
    discovered: slugToPath.size,
    created,
    error,
  };
}

export async function syncAllApproved(): Promise<{
  results: SyncResult[];
  startedAt: string;
}> {
  const startedAt = new Date();
  await ensureProblemsCatalog();
  const approved = await listParticipants("approved");
  const results: SyncResult[] = [];
  for (const p of approved) {
    results.push(await syncParticipant(p.id));
  }
  await setGlobalSync({ at: startedAt, status: "success" });
  return { results, startedAt: startedAt.toISOString() };
}