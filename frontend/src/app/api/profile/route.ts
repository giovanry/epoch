import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getAuth, getAuthDiagnostics } from "@/lib/auth";
import { getDb } from "@/db";
import { pairedDevices, user, userProfiles, userProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = getAuth();
  const db = getDb();
  const diagnostics = getAuthDiagnostics();
  if (!auth || !db) {
    return NextResponse.json({ configured: false, diagnostics }, { status: 200 });
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json(
      { configured: true, authenticated: false, diagnostics },
      { status: 200 }
    );
  }

  const profiles = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, session.user.id));
  const progresses = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, session.user.id));
  const devices = await db
    .select({
      id: pairedDevices.id,
      deviceName: pairedDevices.deviceName,
      osPlatform: pairedDevices.osPlatform,
      lastSeenAt: pairedDevices.lastSeenAt,
    })
    .from(pairedDevices)
    .where(eq(pairedDevices.userId, session.user.id));

  return NextResponse.json({
    configured: true,
    authenticated: true,
    user: session.user,
    profile: profiles[0] ?? null,
    progress: progresses[0] ?? null,
    pairedDevices: devices,
  });
}

export async function PATCH(request: Request) {
  const auth = getAuth();
  const db = getDb();
  if (!auth || !db) {
    return NextResponse.json(
      { error: "Database Neon belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  if (typeof body.revokeDeviceId === "string") {
    await db
      .delete(pairedDevices)
      .where(
        and(
          eq(pairedDevices.id, body.revokeDeviceId),
          eq(pairedDevices.userId, session.user.id)
        )
      );
    return NextResponse.json({ revoked: true });
  }

  const username = String(body.username || session.user.email.split("@")[0])
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");
  const displayName = String(body.displayName || session.user.name || "Pembelajar Epoch");

  const existing = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, session.user.id));

  if (!existing[0]) {
    await db.insert(userProfiles).values({
      userId: session.user.id,
      username,
      displayName,
      bio: String(body.bio || ""),
      links: body.links || {},
      isPublic: Boolean(body.isPublic),
      learningPrefs: body.learningPrefs || undefined,
    });
  } else {
    await db
      .update(userProfiles)
      .set({
        username,
        displayName,
        bio: body.bio !== undefined ? String(body.bio) : existing[0].bio,
        links: body.links ?? existing[0].links,
        isPublic: body.isPublic !== undefined ? Boolean(body.isPublic) : existing[0].isPublic,
        learningPrefs: body.learningPrefs ?? existing[0].learningPrefs,
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.userId, session.user.id));
  }

  return NextResponse.json({ saved: true, username });
}

export async function DELETE(request: Request) {
  const auth = getAuth();
  const db = getDb();
  if (!auth || !db) {
    return NextResponse.json({ error: "Database Neon belum dikonfigurasi." }, { status: 503 });
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  await db.delete(user).where(eq(user.id, session.user.id));
  return NextResponse.json({ deleted: true });
}
