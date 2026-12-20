import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notebookRefs } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { deleteNotebookFromDrive, saveNotebookToDrive } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request, context: { params: { id: string } }) {
  const id = context.params.id;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Notebook tidak ditemukan." }, { status: 404 });
  }
  const db = getDb();
  const auth = getAuth();
  if (!db) {
    return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  }

  const session = auth ? await auth.api.getSession({ headers: request.headers }) : null;
  const rows = await db.select().from(notebookRefs).where(eq(notebookRefs.id, id)).limit(1);
  const row = rows[0];
  if (!row) {
    return NextResponse.json({ error: "Notebook tidak ditemukan." }, { status: 404 });
  }
  if (!row.isPublicShare && row.userId !== session?.user?.id) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  return NextResponse.json({ notebook: row });
}

export async function PATCH(request: Request, context: { params: { id: string } }) {
  const id = context.params.id;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Notebook tidak ditemukan." }, { status: 404 });
  }
  const db = getDb();
  const auth = getAuth();
  if (!db || !auth) {
    return NextResponse.json({ error: "Database atau autentikasi belum dikonfigurasi." }, { status: 503 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const existing = await db
    .select()
    .from(notebookRefs)
    .where(and(eq(notebookRefs.id, id), eq(notebookRefs.userId, session.user.id)))
    .limit(1);
  if (!existing[0]) {
    return NextResponse.json({ error: "Notebook tidak ditemukan." }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (typeof body.title === "string") updates.title = body.title.trim().slice(0, 160) || existing[0].title;
  if (body.description !== undefined) updates.description = typeof body.description === "string" ? body.description.slice(0, 600) : null;
  if (["eksplorasi", "ioai", "eksperimen", "kompetisi"].includes(body.category)) updates.category = body.category;
  if (Array.isArray(body.tags)) updates.tags = body.tags.map(String).slice(0, 16);
  if (body.sourceLabel !== undefined) updates.sourceLabel = typeof body.sourceLabel === "string" ? body.sourceLabel.slice(0, 200) : null;
  if (body.sourceUrl !== undefined) updates.sourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl.slice(0, 500) : null;
  if (body.linkedCurriculumId !== undefined) updates.linkedCurriculumId = typeof body.linkedCurriculumId === "string" ? body.linkedCurriculumId : null;
  if (body.linkedRoadmapNodeId !== undefined) updates.linkedRoadmapNodeId = typeof body.linkedRoadmapNodeId === "string" ? body.linkedRoadmapNodeId : null;
  if (["browser", "companion", "colab"].includes(body.defaultRuntime)) updates.defaultRuntime = body.defaultRuntime;
  if (Array.isArray(body.attachedDatasets)) updates.attachedDatasets = body.attachedDatasets;
  if (Array.isArray(body.versions)) updates.versions = body.versions;
  if (body.ipynbJson && typeof body.ipynbJson === "object") updates.ipynbJson = body.ipynbJson;
  if (typeof body.isPublicShare === "boolean") updates.isPublicShare = body.isPublicShare;

  const [updated] = await db
    .update(notebookRefs)
    .set(updates)
    .where(and(eq(notebookRefs.id, id), eq(notebookRefs.userId, session.user.id)))
    .returning();

  let driveMeta: { driveFileId?: string; colabUrl?: string; syncedAt?: string } | null = null;
  if (body.syncDrive && (body.ipynbJson || updated.ipynbJson)) {
    driveMeta = await saveNotebookToDrive(
      session.user.id,
      updated.id,
      (body.ipynbJson || updated.ipynbJson) as Record<string, unknown>,
      updated.title
    ).catch(() => null);
  }

  return NextResponse.json({
    notebook: driveMeta?.driveFileId
      ? { ...updated, driveFileId: driveMeta.driveFileId, lastSyncedAt: driveMeta.syncedAt }
      : updated,
    drive: driveMeta,
  });
}

export async function DELETE(request: Request, context: { params: { id: string } }) {
  const id = context.params.id;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Notebook tidak ditemukan." }, { status: 404 });
  }
  const db = getDb();
  const auth = getAuth();
  if (!db || !auth) {
    return NextResponse.json({ error: "Database atau autentikasi belum dikonfigurasi." }, { status: 503 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const [deleted] = await db
    .delete(notebookRefs)
    .where(and(eq(notebookRefs.id, id), eq(notebookRefs.userId, session.user.id)))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Notebook tidak ditemukan." }, { status: 404 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("deleteFromDrive") === "true" && deleted.driveFileId) {
    await deleteNotebookFromDrive(session.user.id, deleted.driveFileId);
  }

  return NextResponse.json({ deletedId: deleted.id });
}
