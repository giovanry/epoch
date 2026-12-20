import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uuid,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userProfiles = pgTable("user_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  username: text("username").unique().notNull(),
  displayName: text("display_name").notNull(),
  bio: text("bio").default(""),
  links: jsonb("links")
    .$type<{
      github?: string;
      kaggle?: string;
      linkedin?: string;
    }>()
    .default({}),
  isPublic: boolean("is_public").default(false).notNull(),
  onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
  learningPrefs: jsonb("learning_prefs")
    .$type<{
      level: "pemula" | "menengah" | "kompetisi";
      track: string;
      dailyMinutes: number;
      beginnerModeEli5: boolean;
    }>()
    .default({
      level: "pemula",
      track: "semua",
      dailyMinutes: 30,
      beginnerModeEli5: true,
    }),
  driveFolderId: text("drive_folder_id"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userProgress = pgTable("user_progress", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  totalXp: integer("total_xp").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  streakCount: integer("streak_count").default(0).notNull(),
  lastActiveDate: text("last_active_date"),
  roadmapStates: jsonb("roadmap_states")
    .$type<Record<string, "todo" | "in_progress" | "done">>()
    .default({}),
  branchScores: jsonb("branch_scores").$type<Record<string, number>>().default({}),
  heatmapLog: jsonb("heatmap_log").$type<Record<string, number>>().default({}),
  completedBossFights: jsonb("completed_boss_fights")
    .$type<{ nodeId: string; title: string; repoUrl?: string; completedAt: string }[]>()
    .default([]),
  experimentLogbook: jsonb("experiment_logbook")
    .$type<Record<string, unknown>[]>()
    .default([]),
  ioaiModuleProgress: jsonb("ioai_module_progress")
    .$type<Record<string, { completedSections: string[]; lastReadAt: string }>>()
    .default({}),
  syllabus2027Progress: jsonb("syllabus_2027_progress")
    .$type<Record<string, { theoryDone: boolean; practiceDone: boolean }>>()
    .default({}),
  infermlWatchedIds: jsonb("inferml_watched_ids")
    .$type<string[]>()
    .default([]),
  arenaIoaiAttempts: jsonb("arena_ioai_attempts")
    .$type<
      Record<
        string,
        { status: "in_progress" | "solved" | "review"; timeSpentSec: number; updatedAt: string }
      >
    >()
    .default({}),
  msDsfbProgress: jsonb("ms_dsfb_progress")
    .$type<{
      completedLessons: string[];
      quizScores: Record<string, { score: number; total: number; completedAt: string }>;
      roadmapStates: Record<string, "todo" | "in_progress" | "done">;
    }>()
    .default({
      completedLessons: [],
      quizScores: {},
      roadmapStates: {},
    }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const notebookRefs = pgTable("notebook_refs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").default("eksplorasi").notNull(),
  tags: jsonb("tags").$type<string[]>().default([]).notNull(),
  sourceLabel: text("source_label"),
  sourceUrl: text("source_url"),
  driveFileId: text("drive_file_id"),
  linkedCurriculumId: text("linked_curriculum_id"),
  linkedRoadmapNodeId: text("linked_roadmap_node_id"),
  defaultRuntime: text("default_runtime").default("browser").notNull(),
  attachedDatasets: jsonb("attached_datasets")
    .$type<
      {
        id: string;
        slug: string;
        title: string;
        mountPath: string;
        sourceType: string;
        sourceUrl?: string;
        format?: string;
      }[]
    >()
    .default([])
    .notNull(),
  versions: jsonb("versions")
    .$type<
      {
        version: number;
        label: string;
        savedAt: string;
        snapshotCellCount: number;
        cells?: unknown[];
      }[]
    >()
    .default([])
    .notNull(),
  ipynbJson: jsonb("ipynb_json").$type<Record<string, unknown> | null>(),
  isPublicShare: boolean("is_public_share").default(false).notNull(),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const pairedDevices = pgTable("paired_devices", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  deviceName: text("device_name").notNull(),
  tokenHash: text("token_hash").notNull(),
  osPlatform: text("os_platform"),
  lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
