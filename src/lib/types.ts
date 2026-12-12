export type Difficulty = "easy" | "medium" | "hard" | "unknown";

export type RegistrationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface CatalogProblem {
  slug: string;
  name: string;
  difficulty: Exclude<Difficulty, "unknown">;
}

export interface ParticipantRow {
  id: string;
  fullName: string;
  displayName: string;
  email: string;
  phone: string;
  githubUsername: string;
  repositoryUrl: string;
  experienceLevel: string;
  registrationStatus: RegistrationStatus;
  lastSyncedAt: string | null;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  participantId: string;
  displayName: string;
  githubUsername: string;
  repositoryUrl: string;
  totalPoints: number;
  weeklyPoints: number;
  totalProblems: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  unknownCount: number;
  scoreAchievedAt: string | null;
}

export interface ParticipantProblemRow {
  id: string;
  problemSlug: string;
  problemName: string;
  difficulty: Difficulty;
  points: number;
  repositoryPath: string;
  firstDetectedAt: string;
  scoringStatus: string;
}