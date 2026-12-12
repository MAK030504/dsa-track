import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const difficultyEnum = pgEnum("difficulty", [
  "easy",
  "medium",
  "hard",
  "unknown",
]);

export const registrationStatusEnum = pgEnum("registration_status", [
  "pending",
  "approved",
  "rejected",
  "suspended",
]);

export const syncStatusEnum = pgEnum("sync_status", [
  "running",
  "success",
  "error",
]);

export const participants = pgTable("participants", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  displayName: text("display_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull().default(""),
  githubUsername: text("github_username").notNull(),
  repositoryUrl: text("repository_url").notNull(),
  experienceLevel: text("experience_level").notNull(),
  registrationStatus: registrationStatusEnum("registration_status")
    .notNull()
    .default("pending"),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const problems = pgTable("problems", {
  id: uuid("id").defaultRandom().primaryKey(),
  externalProblemId: text("external_problem_id"),
  problemSlug: text("problem_slug").notNull().unique(),
  problemName: text("problem_name").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  points: integer("points").notNull(),
  source: text("source").notNull().default("neetcode"),
});

export const participantProblems = pgTable(
  "participant_problems",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    repositoryPath: text("repository_path").notNull(),
    firstDetectedAt: timestamp("first_detected_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    lastDetectedAt: timestamp("last_detected_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    scoringStatus: text("scoring_status").notNull().default("counted"),
  },
  (table) => [unique().on(table.participantId, table.problemId)],
);

export const syncLogs = pgTable("sync_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  participantId: uuid("participant_id").references(() => participants.id, {
    onDelete: "set null",
  }),
  repositoryUrl: text("repository_url"),
  startedAt: timestamp("started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  status: syncStatusEnum("status").notNull().default("running"),
  problemsDiscovered: integer("problems_discovered").notNull().default(0),
  errorMessage: text("error_message"),
});

export const scoreSnapshots = pgTable("score_snapshots", {
  id: uuid("id").defaultRandom().primaryKey(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participants.id, { onDelete: "cascade" }),
  totalPoints: integer("total_points").notNull(),
  totalProblems: integer("total_problems").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const syncMetadata = pgTable("sync_metadata", {
  id: integer("id").primaryKey().default(1),
  lastGlobalSyncAt: timestamp("last_global_sync_at", { withTimezone: true }),
  lastGlobalSyncStatus: text("last_global_sync_status"),
});