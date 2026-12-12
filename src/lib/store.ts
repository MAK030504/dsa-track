import { and, desc, eq } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import {
  participantProblems,
  participants,
  problems,
  scoreSnapshots,
  syncLogs,
  syncMetadata,
} from "@/db/schema";
import { allCatalogProblems } from "@/lib/catalog";
import { memoryStore } from "@/lib/memory-store";
import { pointsForDifficulty } from "@/lib/scoring";
import type {
  LeaderboardEntry,
  ParticipantProblemRow,
  ParticipantRow,
  RegistrationStatus,
} from "@/lib/types";
import { getWeekBounds, isInCurrentWeekPkt } from "@/lib/timezone";

export function usingSampleData(): boolean {
  return !hasDatabase();
}

export async function ensureProblemsCatalog() {
  if (!db) return memoryStore.ensureProblemsCatalog();
  for (const entry of allCatalogProblems()) {
    await db
      .insert(problems)
      .values({
        problemSlug: entry.slug,
        problemName: entry.name,
        difficulty: entry.difficulty,
        points: pointsForDifficulty(entry.difficulty),
        source: "neetcode",
      })
      .onConflictDoNothing({ target: problems.problemSlug });
  }
}

export async function createParticipant(
  input: Omit<
    ParticipantRow,
    "id" | "createdAt" | "lastSyncedAt" | "registrationStatus"
  > & { registrationStatus?: RegistrationStatus },
): Promise<ParticipantRow> {
  if (!db) return memoryStore.createParticipant(input);

  const [row] = await db
    .insert(participants)
    .values({
      fullName: input.fullName,
      displayName: input.displayName,
      email: input.email,
      phone: input.phone,
      githubUsername: input.githubUsername,
      repositoryUrl: input.repositoryUrl,
      experienceLevel: input.experienceLevel,
      registrationStatus: input.registrationStatus ?? "pending",
    })
    .returning();
  return mapParticipant(row!);
}

export async function getParticipantByEmail(
  email: string,
): Promise<ParticipantRow | null> {
  if (!db) return memoryStore.getParticipantByEmail(email);
  const rows = await db
    .select()
    .from(participants)
    .where(eq(participants.email, email.toLowerCase()))
    .limit(1);
  return rows[0] ? mapParticipant(rows[0]) : null;
}

export async function getParticipant(
  id: string,
): Promise<ParticipantRow | null> {
  if (!db) return memoryStore.getParticipant(id);
  const rows = await db
    .select()
    .from(participants)
    .where(eq(participants.id, id))
    .limit(1);
  return rows[0] ? mapParticipant(rows[0]) : null;
}

export async function listParticipants(
  status?: RegistrationStatus,
): Promise<ParticipantRow[]> {
  if (!db) return memoryStore.listParticipants(status);
  const rows = status
    ? await db
        .select()
        .from(participants)
        .where(eq(participants.registrationStatus, status))
        .orderBy(desc(participants.createdAt))
    : await db.select().from(participants).orderBy(desc(participants.createdAt));
  return rows.map(mapParticipant);
}

export async function updateParticipantStatus(
  id: string,
  status: RegistrationStatus,
): Promise<ParticipantRow | null> {
  if (!db) return memoryStore.updateParticipantStatus(id, status);
  const [row] = await db
    .update(participants)
    .set({ registrationStatus: status, updatedAt: new Date() })
    .where(eq(participants.id, id))
    .returning();
  return row ? mapParticipant(row) : null;
}

export async function upsertProblemFromSlug(
  slug: string,
  name: string,
  difficulty: "easy" | "medium" | "hard" | "unknown",
) {
  if (!db) return memoryStore.upsertProblemFromSlug(slug, name, difficulty);
  const points =
    difficulty === "unknown" ? 0 : pointsForDifficulty(difficulty);
  const [row] = await db
    .insert(problems)
    .values({
      problemSlug: slug,
      problemName: name,
      difficulty,
      points,
      source: "neetcode",
    })
    .onConflictDoUpdate({
      target: problems.problemSlug,
      set: { problemName: name, difficulty, points },
    })
    .returning();
  return row!;
}

export async function getProblemBySlug(slug: string) {
  if (!db) return memoryStore.getProblemBySlug(slug);
  const rows = await db
    .select()
    .from(problems)
    .where(eq(problems.problemSlug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function upsertParticipantProblem(input: {
  participantId: string;
  problemId: string;
  repositoryPath: string;
  detectedAt: Date;
}) {
  if (!db) {
    return memoryStore.upsertParticipantProblem({
      ...input,
      detectedAt: input.detectedAt.toISOString(),
    });
  }

  const existing = await db
    .select()
    .from(participantProblems)
    .where(
      and(
        eq(participantProblems.participantId, input.participantId),
        eq(participantProblems.problemId, input.problemId),
      ),
    )
    .limit(1);

  if (existing[0]) {
    await db
      .update(participantProblems)
      .set({
        lastDetectedAt: input.detectedAt,
        repositoryPath: input.repositoryPath,
      })
      .where(eq(participantProblems.id, existing[0].id));
    return { created: false, id: existing[0].id };
  }

  const [row] = await db
    .insert(participantProblems)
    .values({
      participantId: input.participantId,
      problemId: input.problemId,
      repositoryPath: input.repositoryPath,
      firstDetectedAt: input.detectedAt,
      lastDetectedAt: input.detectedAt,
    })
    .returning();
  return { created: true, id: row!.id };
}

export async function listParticipantProblems(
  participantId: string,
): Promise<ParticipantProblemRow[]> {
  if (!db) return memoryStore.listParticipantProblems(participantId);

  const rows = await db
    .select({
      id: participantProblems.id,
      problemSlug: problems.problemSlug,
      problemName: problems.problemName,
      difficulty: problems.difficulty,
      points: problems.points,
      repositoryPath: participantProblems.repositoryPath,
      firstDetectedAt: participantProblems.firstDetectedAt,
      scoringStatus: participantProblems.scoringStatus,
    })
    .from(participantProblems)
    .innerJoin(problems, eq(participantProblems.problemId, problems.id))
    .where(eq(participantProblems.participantId, participantId))
    .orderBy(desc(participantProblems.firstDetectedAt));

  return rows.map((r) => ({
    id: r.id,
    problemSlug: r.problemSlug,
    problemName: r.problemName,
    difficulty: r.difficulty,
    points: r.points,
    repositoryPath: r.repositoryPath,
    firstDetectedAt: r.firstDetectedAt.toISOString(),
    scoringStatus: r.scoringStatus,
  }));
}

export async function buildLeaderboard(
  mode: "overall" | "weekly" | "problems",
): Promise<LeaderboardEntry[]> {
  if (!db) return memoryStore.buildLeaderboard(mode);

  const approved = await listParticipants("approved");
  const entries: LeaderboardEntry[] = [];

  for (const p of approved) {
    const probs = await listParticipantProblems(p.id);
    let easyCount = 0,
      mediumCount = 0,
      hardCount = 0,
      unknownCount = 0;
    let totalPoints = 0;
    let weeklyPoints = 0;
    let scoreAchievedAt: string | null = null;

    for (const pr of probs) {
      if (pr.scoringStatus !== "counted") continue;
      if (pr.difficulty === "easy") easyCount++;
      else if (pr.difficulty === "medium") mediumCount++;
      else if (pr.difficulty === "hard") hardCount++;
      else unknownCount++;
      totalPoints += pr.points;
      if (isInCurrentWeekPkt(pr.firstDetectedAt)) weeklyPoints += pr.points;
      if (!scoreAchievedAt || pr.firstDetectedAt > scoreAchievedAt) {
        scoreAchievedAt = pr.firstDetectedAt;
      }
    }

    entries.push({
      rank: 0,
      participantId: p.id,
      displayName: p.displayName,
      githubUsername: p.githubUsername,
      repositoryUrl: p.repositoryUrl,
      totalPoints,
      weeklyPoints,
      totalProblems: probs.length,
      easyCount,
      mediumCount,
      hardCount,
      unknownCount,
      scoreAchievedAt,
    });
  }

  entries.sort((a, b) => {
    const scoreA =
      mode === "weekly"
        ? a.weeklyPoints
        : mode === "problems"
          ? a.totalProblems
          : a.totalPoints;
    const scoreB =
      mode === "weekly"
        ? b.weeklyPoints
        : mode === "problems"
          ? b.totalProblems
          : b.totalPoints;
    if (scoreB !== scoreA) return scoreB - scoreA;
    if (b.totalProblems !== a.totalProblems) return b.totalProblems - a.totalProblems;
    if (b.hardCount !== a.hardCount) return b.hardCount - a.hardCount;
    if (b.mediumCount !== a.mediumCount) return b.mediumCount - a.mediumCount;
    const ta = a.scoreAchievedAt ? new Date(a.scoreAchievedAt).getTime() : Infinity;
    const tb = b.scoreAchievedAt ? new Date(b.scoreAchievedAt).getTime() : Infinity;
    return ta - tb;
  });

  return entries.map((e, i) => ({ ...e, rank: i + 1 }));
}

export async function appendSyncLog(input: {
  participantId: string | null;
  repositoryUrl: string | null;
  startedAt: Date;
  completedAt: Date | null;
  status: "running" | "success" | "error";
  problemsDiscovered: number;
  errorMessage: string | null;
}) {
  if (!db) {
    return memoryStore.appendSyncLog({
      participantId: input.participantId,
      repositoryUrl: input.repositoryUrl,
      startedAt: input.startedAt.toISOString(),
      completedAt: input.completedAt?.toISOString() ?? null,
      status: input.status,
      problemsDiscovered: input.problemsDiscovered,
      errorMessage: input.errorMessage,
    });
  }
  const [row] = await db
    .insert(syncLogs)
    .values({
      participantId: input.participantId,
      repositoryUrl: input.repositoryUrl,
      startedAt: input.startedAt,
      completedAt: input.completedAt,
      status: input.status,
      problemsDiscovered: input.problemsDiscovered,
      errorMessage: input.errorMessage,
    })
    .returning({ id: syncLogs.id });
  return row!.id;
}

export async function listSyncLogs(limit = 50) {
  if (!db) return memoryStore.listSyncLogs(limit);
  return db
    .select()
    .from(syncLogs)
    .orderBy(desc(syncLogs.startedAt))
    .limit(limit);
}

export async function setGlobalSync(meta: { at: Date; status: string }) {
  if (!db) {
    return memoryStore.setGlobalSync({
      at: meta.at.toISOString(),
      status: meta.status,
    });
  }
  await db
    .insert(syncMetadata)
    .values({
      lastGlobalSyncAt: meta.at,
      lastGlobalSyncStatus: meta.status,
    })
    .onConflictDoUpdate({
      target: syncMetadata.id,
      set: {
        lastGlobalSyncAt: meta.at,
        lastGlobalSyncStatus: meta.status,
      },
    });
}

export async function getGlobalSync() {
  if (!db) return memoryStore.getGlobalSync();
  const rows = await db.select().from(syncMetadata).limit(1);
  const row = rows[0];
  return {
    lastGlobalSyncAt: row?.lastGlobalSyncAt?.toISOString() ?? null,
    lastGlobalSyncStatus: row?.lastGlobalSyncStatus ?? null,
  };
}

export async function touchParticipantSync(participantId: string) {
  if (!db) return memoryStore.touchParticipantSync(participantId);
  await db
    .update(participants)
    .set({ lastSyncedAt: new Date(), updatedAt: new Date() })
    .where(eq(participants.id, participantId));
}

export async function recordScoreSnapshot(participantId: string) {
  if (!db) return;
  const probs = await listParticipantProblems(participantId);
  const totalPoints = probs.reduce((s, p) => s + p.points, 0);
  await db.insert(scoreSnapshots).values({
    participantId,
    totalPoints,
    totalProblems: probs.length,
  });
}

function mapParticipant(row: typeof participants.$inferSelect): ParticipantRow {
  return {
    id: row.id,
    fullName: row.fullName,
    displayName: row.displayName,
    email: row.email,
    phone: row.phone,
    githubUsername: row.githubUsername,
    repositoryUrl: row.repositoryUrl,
    experienceLevel: row.experienceLevel,
    registrationStatus: row.registrationStatus,
    lastSyncedAt: row.lastSyncedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}