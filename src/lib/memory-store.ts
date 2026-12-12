import { randomUUID } from "crypto";
import { allCatalogProblems } from "@/lib/catalog";
import { pointsForDifficulty } from "@/lib/scoring";
import type {
  LeaderboardEntry,
  ParticipantProblemRow,
  ParticipantRow,
  RegistrationStatus,
} from "@/lib/types";
import { isInCurrentWeekPkt } from "@/lib/timezone";

interface MemoryProblem {
  id: string;
  slug: string;
  name: string;
  difficulty: "easy" | "medium" | "hard" | "unknown";
  points: number;
}

interface MemoryParticipantProblem {
  id: string;
  participantId: string;
  problemId: string;
  repositoryPath: string;
  firstDetectedAt: string;
  lastDetectedAt: string;
  scoringStatus: string;
}

interface MemorySyncLog {
  id: string;
  participantId: string | null;
  repositoryUrl: string | null;
  startedAt: string;
  completedAt: string | null;
  status: "running" | "success" | "error";
  problemsDiscovered: number;
  errorMessage: string | null;
}

const problems = new Map<string, MemoryProblem>();
for (const p of allCatalogProblems()) {
  const id = randomUUID();
  problems.set(p.slug, {
    id,
    slug: p.slug,
    name: p.name,
    difficulty: p.difficulty,
    points: pointsForDifficulty(p.difficulty),
  });
}

const participants = new Map<string, ParticipantRow & { internal: true }>();
const participantProblems = new Map<string, MemoryParticipantProblem>();
const syncLogs: MemorySyncLog[] = [];

let lastGlobalSyncAt: string | null = null;
let lastGlobalSyncStatus: string | null = null;

function seedDemo() {
  if (participants.size > 0) return;
  const demo: ParticipantRow = {
    id: randomUUID(),
    fullName: "Ayesha Khan",
    displayName: "Ayesha K.",
    email: "ayesha@example.giki.edu.pk",
    phone: "+923001234567",
    githubUsername: "ayesha-demo",
    repositoryUrl: "https://github.com/neetcode-gh/neetcode-submissions",
    experienceLevel: "intermediate",
    registrationStatus: "approved",
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  participants.set(demo.id, { ...demo, internal: true });

  const demos = [
    { slug: "two-integer-sum", path: "Data Structures & Algorithms/two-integer-sum/submission-0.py" },
    { slug: "valid-parentheses", path: "Data Structures & Algorithms/valid-parentheses/submission-0.py" },
    { slug: "binary-search", path: "Data Structures & Algorithms/binary-search/submission-0.ts" },
  ];
  const now = Date.now();
  for (const [i, item] of demos.entries()) {
    const problem = problems.get(item.slug);
    if (!problem) continue;
    const id = randomUUID();
    const detected = new Date(now - i * 86400000).toISOString();
    participantProblems.set(id, {
      id,
      participantId: demo.id,
      problemId: problem.id,
      repositoryPath: item.path,
      firstDetectedAt: detected,
      lastDetectedAt: detected,
      scoringStatus: "counted",
    });
  }
}

seedDemo();

export const memoryStore = {
  isMemoryMode: true as const,

  async ensureProblemsCatalog() {
    /* seeded at load */
  },

  async createParticipant(input: Omit<ParticipantRow, "id" | "createdAt" | "lastSyncedAt" | "registrationStatus"> & { registrationStatus?: RegistrationStatus }) {
    const id = randomUUID();
    const row: ParticipantRow = {
      id,
      fullName: input.fullName,
      displayName: input.displayName,
      email: input.email,
      phone: input.phone,
      githubUsername: input.githubUsername,
      repositoryUrl: input.repositoryUrl,
      experienceLevel: input.experienceLevel,
      registrationStatus: input.registrationStatus ?? "pending",
      lastSyncedAt: null,
      createdAt: new Date().toISOString(),
    };
    participants.set(id, { ...row, internal: true });
    return row;
  },

  async getParticipantByEmail(email: string) {
    for (const p of participants.values()) {
      if (p.email.toLowerCase() === email.toLowerCase()) return p;
    }
    return null;
  },

  async getParticipant(id: string) {
    return participants.get(id) ?? null;
  },

  async listParticipants(status?: RegistrationStatus) {
    const all = [...participants.values()].map(({ internal: _, ...p }) => p);
    if (!status) return all;
    return all.filter((p) => p.registrationStatus === status);
  },

  async updateParticipantStatus(id: string, status: RegistrationStatus) {
    const p = participants.get(id);
    if (!p) return null;
    p.registrationStatus = status;
    participants.set(id, p);
    return p;
  },

  async upsertProblemFromSlug(slug: string, name: string, difficulty: MemoryProblem["difficulty"]) {
    let existing = [...problems.values()].find((p) => p.slug === slug);
    if (existing) return existing;
    existing = {
      id: randomUUID(),
      slug,
      name,
      difficulty,
      points: difficulty === "unknown" ? 0 : pointsForDifficulty(difficulty),
    };
    problems.set(slug, existing);
    return existing;
  },

  async getProblemBySlug(slug: string) {
    return problems.get(slug) ?? null;
  },

  async upsertParticipantProblem(input: {
    participantId: string;
    problemId: string;
    repositoryPath: string;
    detectedAt: string;
  }) {
    for (const pp of participantProblems.values()) {
      if (pp.participantId === input.participantId && pp.problemId === input.problemId) {
        pp.lastDetectedAt = input.detectedAt;
        pp.repositoryPath = input.repositoryPath;
        return { created: false, id: pp.id };
      }
    }
    const id = randomUUID();
    participantProblems.set(id, {
      id,
      participantId: input.participantId,
      problemId: input.problemId,
      repositoryPath: input.repositoryPath,
      firstDetectedAt: input.detectedAt,
      lastDetectedAt: input.detectedAt,
      scoringStatus: "counted",
    });
    return { created: true, id };
  },

  async listParticipantProblems(participantId: string): Promise<ParticipantProblemRow[]> {
    const rows: ParticipantProblemRow[] = [];
    for (const pp of participantProblems.values()) {
      if (pp.participantId !== participantId) continue;
      const problem = [...problems.values()].find((p) => p.id === pp.problemId);
      if (!problem) continue;
      rows.push({
        id: pp.id,
        problemSlug: problem.slug,
        problemName: problem.name,
        difficulty: problem.difficulty,
        points: problem.points,
        repositoryPath: pp.repositoryPath,
        firstDetectedAt: pp.firstDetectedAt,
        scoringStatus: pp.scoringStatus,
      });
    }
    return rows.sort(
      (a, b) =>
        new Date(b.firstDetectedAt).getTime() - new Date(a.firstDetectedAt).getTime(),
    );
  },

  async buildLeaderboard(mode: "overall" | "weekly" | "problems"): Promise<LeaderboardEntry[]> {
    const approved = await this.listParticipants("approved");
    const entries: LeaderboardEntry[] = [];

    for (const p of approved) {
      const probs = await this.listParticipantProblems(p.id);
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
        if (isInCurrentWeekPkt(pr.firstDetectedAt)) {
          weeklyPoints += pr.points;
        }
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
  },

  async appendSyncLog(log: Omit<MemorySyncLog, "id">) {
    const id = randomUUID();
    syncLogs.unshift({ id, ...log });
    return id;
  },

  async listSyncLogs(limit = 50) {
    return syncLogs.slice(0, limit);
  },

  async setGlobalSync(meta: { at: string; status: string }) {
    lastGlobalSyncAt = meta.at;
    lastGlobalSyncStatus = meta.status;
  },

  async getGlobalSync() {
    return { lastGlobalSyncAt, lastGlobalSyncStatus };
  },

  async touchParticipantSync(participantId: string) {
    const p = participants.get(participantId);
    if (!p) return;
    p.lastSyncedAt = new Date().toISOString();
    participants.set(participantId, p);
  },
};