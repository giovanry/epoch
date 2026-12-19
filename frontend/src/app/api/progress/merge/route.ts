import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/db";
import { userProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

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
  const incomingXp = Number(body.xpEarned ?? 0);
  const incomingRoadmap =
    body.roadmapStates && typeof body.roadmapStates === "object" ? body.roadmapStates : {};
  const incomingHeatmap =
    body.heatmapLog && typeof body.heatmapLog === "object" ? body.heatmapLog : {};
  const incomingLogbook = Array.isArray(body.experimentLogbook)
    ? body.experimentLogbook
    : [];

  const existingRows = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, session.user.id));

  const current = existingRows[0];
  const mergedRoadmap = { ...(current?.roadmapStates ?? {}), ...incomingRoadmap };
  const mergedHeatmap: Record<string, number> = { ...(current?.heatmapLog ?? {}) };
  for (const [day, count] of Object.entries(incomingHeatmap)) {
    mergedHeatmap[day] = Math.max(mergedHeatmap[day] ?? 0, Number(count) || 0);
  }
  const mergedXp = (current?.totalXp ?? 0) + Math.max(0, incomingXp);
  const nextLevel = Math.max(1, Math.floor(mergedXp / 250) + 1);
  const mergedLogbook = [
    ...(current?.experimentLogbook ?? []),
    ...incomingLogbook,
  ].slice(-100);

  if (!current) {
    await db.insert(userProgress).values({
      userId: session.user.id,
      totalXp: mergedXp,
      level: nextLevel,
      roadmapStates: mergedRoadmap,
      heatmapLog: mergedHeatmap,
      experimentLogbook: mergedLogbook,
      lastActiveDate: new Date().toISOString().slice(0, 10),
    });
  } else {
    await db
      .update(userProgress)
      .set({
        totalXp: mergedXp,
        level: nextLevel,
        roadmapStates: mergedRoadmap,
        heatmapLog: mergedHeatmap,
        experimentLogbook: mergedLogbook,
        lastActiveDate: new Date().toISOString().slice(0, 10),
        updatedAt: new Date(),
      })
      .where(eq(userProgress.userId, session.user.id));
  }

  return NextResponse.json({
    merged: true,
    totalXp: mergedXp,
    level: nextLevel,
  });
}
