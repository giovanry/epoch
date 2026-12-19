import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/db";
import { userProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

type RoadmapStatus = "todo" | "in_progress" | "done";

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

  const computedXp =
    outCompletedModules.length * 50 +
    Object.keys(outProblemScores).length * 40 +
    outCompletedNotebooks.length * 25;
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
    syncedAt: new Date().toISOString(),
  });
}
