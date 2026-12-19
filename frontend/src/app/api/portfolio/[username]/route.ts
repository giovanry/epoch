import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { userProfiles, userProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { username: string } }
) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Portfolio service unavailable." }, { status: 404 });
  }

  const cleanUsername = context.params.username.toLowerCase();
  const profiles = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.username, cleanUsername));

  const profile = profiles[0];
  if (!profile || !profile.isPublic) {
    return NextResponse.json({ error: "Portofolio bersifat privat atau tidak ditemukan." }, { status: 404 });
  }

  const progresses = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, profile.userId));
  const progress = progresses[0];

  // Return strictly public summary fields; private notes and logbooks are never exposed.
  return NextResponse.json({
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    links: profile.links,
    level: progress?.level ?? 1,
    totalXp: progress?.totalXp ?? 0,
    streakCount: progress?.streakCount ?? 0,
    branchScores: progress?.branchScores ?? {},
    heatmapLog: progress?.heatmapLog ?? {},
    completedBossFights: progress?.completedBossFights ?? [],
  });
}
