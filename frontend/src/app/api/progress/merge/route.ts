import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/db";
import { userProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

type RoadmapStatus = "todo" | "in_progress" | "done";
type IoaiModuleMap = Record<string, { completedSections: string[]; lastReadAt: string }>;
type SyllabusMap = Record<string, { theoryDone: boolean; practiceDone: boolean }>;
type ArenaAttemptsMap = Record<
  string,
  { status: "in_progress" | "solved" | "review"; timeSpentSec: number; updatedAt: string }
>;

function mergeStatus(a?: RoadmapStatus, b?: RoadmapStatus): RoadmapStatus {
  if (a === "done" || b === "done") return "done";
  if (a === "in_progress" || b === "in_progress") return "in_progress";
  return "todo";
}

export async function POST(request: Request) {
  const auth = getAuth();
  const db = getDb();
  if (!auth || !db) {
    return NextResponse.json(
      { error: "Neon Postgres atau Google OAuth belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const completedModules = Array.isArray(body.completedModules)
    ? (body.completedModules as unknown[]).filter((s): s is string => typeof s === "string")
    : [];
  const inProgressModules = Array.isArray(body.inProgressModules)
    ? (body.inProgressModules as unknown[]).filter((s): s is string => typeof s === "string")
    : [];
  const completedNotebooks = Array.isArray(body.completedNotebooks)
    ? (body.completedNotebooks as unknown[]).filter((s): s is string => typeof s === "string")
    : [];
  const incomingProblemScores =
    body.solvedProblemScores && typeof body.solvedProblemScores === "object"
      ? (body.solvedProblemScores as Record<string, number>)
      : {};
  const incomingRoadmap =
    body.roadmapStates && typeof body.roadmapStates === "object"
      ? (body.roadmapStates as Record<string, RoadmapStatus>)
      : {};
  const incomingHeatmap =
    body.heatmapLog && typeof body.heatmapLog === "object"
      ? (body.heatmapLog as Record<string, number>)
      : {};
  const incomingLogbook = Array.isArray(body.experimentLogbook)
    ? (body.experimentLogbook as Record<string, unknown>[])
    : [];

  const incomingIoaiModules =
    body.ioaiModuleProgress && typeof body.ioaiModuleProgress === "object"
      ? (body.ioaiModuleProgress as IoaiModuleMap)
      : {};
  const incomingSyllabus =
    body.syllabus2027Progress && typeof body.syllabus2027Progress === "object"
      ? (body.syllabus2027Progress as SyllabusMap)
      : {};
  const incomingWatched = Array.isArray(body.infermlWatchedIds)
    ? (body.infermlWatchedIds as unknown[]).filter((s): s is string => typeof s === "string")
    : [];
  const incomingAttempts =
    body.arenaIoaiAttempts && typeof body.arenaIoaiAttempts === "object"
      ? (body.arenaIoaiAttempts as ArenaAttemptsMap)
      : {};
  const incomingMsDsfb =
    body.msDsfbProgress && typeof body.msDsfbProgress === "object"
      ? (body.msDsfbProgress as {
          completedLessons?: string[];
          quizScores?: Record<string, { score: number; total: number; completedAt: string }>;
          roadmapStates?: Record<string, RoadmapStatus>;
        })
      : {};

  const existingRows = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, session.user.id));

  const current = existingRows[0];
  const mergedRoadmap: Record<string, RoadmapStatus> = {
    ...(current?.roadmapStates ?? {}),
  };

  for (const [key, val] of Object.entries(incomingRoadmap)) {
    mergedRoadmap[key] = mergeStatus(mergedRoadmap[key], val);
  }
  for (const slug of inProgressModules) {
    mergedRoadmap[slug] = mergeStatus(mergedRoadmap[slug], "in_progress");
  }
  for (const slug of completedModules) {
    mergedRoadmap[slug] = "done";
  }
  for (const nbId of completedNotebooks) {
    mergedRoadmap[`nb:${nbId}`] = "done";
  }

  const mergedBranchScores: Record<string, number> = {
    ...(current?.branchScores ?? {}),
  };
  for (const [probId, rawScore] of Object.entries(incomingProblemScores)) {
    const score = Number(rawScore);
    if (Number.isFinite(score)) {
      const key = probId.startsWith("prob:") ? probId : `prob:${probId}`;
      mergedBranchScores[key] = Math.max(mergedBranchScores[key] ?? 0, score);
    }
  }

  const mergedHeatmap: Record<string, number> = { ...(current?.heatmapLog ?? {}) };
  for (const [day, count] of Object.entries(incomingHeatmap)) {
    mergedHeatmap[day] = Math.max(mergedHeatmap[day] ?? 0, Number(count) || 0);
  }

  const logById = new Map<string, Record<string, unknown>>();
  for (const item of current?.experimentLogbook ?? []) {
    const id = typeof item.id === "string" ? item.id : JSON.stringify(item);
    logById.set(id, item);
  }
  for (const item of incomingLogbook) {
    const id = typeof item.id === "string" ? item.id : JSON.stringify(item);
    logById.set(id, item);
  }
  const mergedLogbook = Array.from(logById.values()).slice(-100);

  const mergedIoaiModules: IoaiModuleMap = { ...(current?.ioaiModuleProgress ?? {}) };
  for (const [modId, val] of Object.entries(incomingIoaiModules)) {
    const prev = mergedIoaiModules[modId];
    mergedIoaiModules[modId] = {
      completedSections: Array.from(
        new Set([...(prev?.completedSections ?? []), ...(val?.completedSections ?? [])])
      ),
      lastReadAt:
        !prev || (val?.lastReadAt && val.lastReadAt > prev.lastReadAt)
          ? val?.lastReadAt || new Date().toISOString()
          : prev.lastReadAt,
    };
  }

  const mergedSyllabus: SyllabusMap = { ...(current?.syllabus2027Progress ?? {}) };
  for (const [id, val] of Object.entries(incomingSyllabus)) {
    const prev = mergedSyllabus[id];
    mergedSyllabus[id] = {
      theoryDone: Boolean(prev?.theoryDone || val?.theoryDone),
      practiceDone: Boolean(prev?.practiceDone || val?.practiceDone),
    };
  }

  const mergedWatched = Array.from(
    new Set([...(current?.infermlWatchedIds ?? []), ...incomingWatched])
  );

  const mergedAttempts: ArenaAttemptsMap = { ...(current?.arenaIoaiAttempts ?? {}) };
  for (const [probId, val] of Object.entries(incomingAttempts)) {
    const prev = mergedAttempts[probId];
    if (!prev || val.status === "solved" || (val.updatedAt && val.updatedAt > prev.updatedAt)) {
      mergedAttempts[probId] = {
        status: prev?.status === "solved" ? "solved" : val.status,
        timeSpentSec: Math.max(prev?.timeSpentSec ?? 0, val.timeSpentSec ?? 0),
        updatedAt: val.updatedAt || prev?.updatedAt || new Date().toISOString(),
      };
    }
  }

  const curMsDsfb = current?.msDsfbProgress ?? {
    completedLessons: [],
    quizScores: {},
    roadmapStates: {},
  };
  const mergedMsCompletedLessons = Array.from(
    new Set([
      ...(curMsDsfb.completedLessons ?? []),
      ...(Array.isArray(incomingMsDsfb.completedLessons) ? incomingMsDsfb.completedLessons : []),
    ])
  );
  const mergedMsQuizScores: Record<string, { score: number; total: number; completedAt: string }> = {
    ...(curMsDsfb.quizScores ?? {}),
  };
  for (const [qid, qval] of Object.entries(incomingMsDsfb.quizScores ?? {})) {
    const prev = mergedMsQuizScores[qid];
    if (!prev || qval.score >= prev.score) {
      mergedMsQuizScores[qid] = qval;
    }
  }
  const mergedMsRoadmapStates: Record<string, RoadmapStatus> = {
    ...(curMsDsfb.roadmapStates ?? {}),
  };
  for (const [nodeId, st] of Object.entries(incomingMsDsfb.roadmapStates ?? {})) {
    mergedMsRoadmapStates[nodeId] = mergeStatus(mergedMsRoadmapStates[nodeId], st);
  }
  for (const slug of mergedMsCompletedLessons) {
    mergedMsRoadmapStates[slug] = "done";
  }
  const mergedMsDsfb = {
    completedLessons: mergedMsCompletedLessons,
    quizScores: mergedMsQuizScores,
    roadmapStates: mergedMsRoadmapStates,
  };

  const outCompletedModules: string[] = [];
  const outInProgressModules: string[] = [];
  const outCompletedNotebooks: string[] = [];
  for (const [key, state] of Object.entries(mergedRoadmap)) {
    if (key.startsWith("nb:")) {
      if (state === "done") outCompletedNotebooks.push(key.slice(3));
    } else if (state === "done") {
      outCompletedModules.push(key);
    } else if (state === "in_progress") {
      outInProgressModules.push(key);
    }
  }

  const outProblemScores: Record<string, number> = {};
  for (const [key, score] of Object.entries(mergedBranchScores)) {
    if (key.startsWith("prob:")) {
      outProblemScores[key.slice(5)] = score;
    }
  }

  const syllabusChecks = Object.values(mergedSyllabus).reduce(
    (sum, item) => sum + (item.theoryDone ? 1 : 0) + (item.practiceDone ? 1 : 0),
    0
  );
  const ioaiSolvedCount = Object.values(mergedAttempts).filter((a) => a.status === "solved").length;

  const computedXp =
    outCompletedModules.length * 50 +
    Object.keys(outProblemScores).length * 40 +
    outCompletedNotebooks.length * 25 +
    syllabusChecks * 15 +
    ioaiSolvedCount * 60 +
    mergedWatched.length * 10 +
    mergedMsDsfb.completedLessons.length * 35 +
    Object.keys(mergedMsDsfb.quizScores).length * 15;
  const mergedXp = Math.max(current?.totalXp ?? 0, computedXp);
  const nextLevel = Math.max(1, Math.floor(mergedXp / 250) + 1);
  const todayStr = new Date().toISOString().slice(0, 10);
  const streakCount = Math.max(current?.streakCount ?? 0, mergedXp > 0 ? 1 : 0);

  if (!current) {
    await db.insert(userProgress).values({
      userId: session.user.id,
      totalXp: mergedXp,
      level: nextLevel,
      streakCount,
      roadmapStates: mergedRoadmap,
      branchScores: mergedBranchScores,
      heatmapLog: mergedHeatmap,
      experimentLogbook: mergedLogbook,
      ioaiModuleProgress: mergedIoaiModules,
      syllabus2027Progress: mergedSyllabus,
      infermlWatchedIds: mergedWatched,
      arenaIoaiAttempts: mergedAttempts,
      msDsfbProgress: mergedMsDsfb,
      lastActiveDate: todayStr,
    });
  } else {
    await db
      .update(userProgress)
      .set({
        totalXp: mergedXp,
        level: nextLevel,
        streakCount,
        roadmapStates: mergedRoadmap,
        branchScores: mergedBranchScores,
        heatmapLog: mergedHeatmap,
        experimentLogbook: mergedLogbook,
        ioaiModuleProgress: mergedIoaiModules,
        syllabus2027Progress: mergedSyllabus,
        infermlWatchedIds: mergedWatched,
        arenaIoaiAttempts: mergedAttempts,
        msDsfbProgress: mergedMsDsfb,
        lastActiveDate: todayStr,
        updatedAt: new Date(),
      })
      .where(eq(userProgress.userId, session.user.id));
  }

  return NextResponse.json({
    merged: true,
    totalXp: mergedXp,
    level: nextLevel,
    streakCount,
    completedModules: outCompletedModules,
    inProgressModules: outInProgressModules,
    completedNotebooks: outCompletedNotebooks,
    solvedProblemScores: outProblemScores,
    experimentLogbook: mergedLogbook,
    ioaiModuleProgress: mergedIoaiModules,
    syllabus2027Progress: mergedSyllabus,
    infermlWatchedIds: mergedWatched,
    arenaIoaiAttempts: mergedAttempts,
    msDsfbProgress: mergedMsDsfb,
    syncedAt: new Date().toISOString(),
  });
}
