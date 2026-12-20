import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notebookRefs } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { saveNotebookToDrive } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const db = getDb();
  const auth = getAuth();
  if (!db || !auth) {
    return NextResponse.json({ authenticated: false, notebooks: [] }, { status: 200 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ authenticated: false, notebooks: [] }, { status: 200 });
  }

  const rows = await db
    .select()
    .from(notebookRefs)
    .where(eq(notebookRefs.userId, session.user.id))
    .orderBy(desc(notebookRefs.updatedAt));

  return NextResponse.json({ authenticated: true, notebooks: rows });
}

export async function POST(request: Request) {
  const db = getDb();
  const auth = getAuth();
  if (!db || !auth) {
    return NextResponse.json({ error: "Database atau autentikasi belum dikonfigurasi." }, { status: 503 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title || "Notebook Tanpa Judul").trim().slice(0, 160);
  const category = ["eksplorasi", "ioai", "eksperimen", "kompetisi"].includes(body.category)
    ? body.category
    : "eksplorasi";
  const defaultRuntime = ["browser", "companion", "colab"].includes(body.defaultRuntime)
    ? body.defaultRuntime
    : "browser";

  const [created] = await db
    .insert(notebookRefs)
    .values({
      userId: session.user.id,
      title,
      description: typeof body.description === "string" ? body.description.slice(0, 600) : null,
      category,
      tags: Array.isArray(body.tags) ? body.tags.map(String).slice(0, 16) : [],
      sourceLabel: typeof body.sourceLabel === "string" ? body.sourceLabel.slice(0, 200) : null,
      sourceUrl: typeof body.sourceUrl === "string" ? body.sourceUrl.slice(0, 500) : null,
      linkedCurriculumId: typeof body.linkedCurriculumId === "string" ? body.linkedCurriculumId : null,
      linkedRoadmapNodeId: typeof body.linkedRoadmapNodeId === "string" ? body.linkedRoadmapNodeId : null,
      defaultRuntime,
      attachedDatasets: Array.isArray(body.attachedDatasets) ? body.attachedDatasets : [],
      versions: Array.isArray(body.versions) ? body.versions : [],
      ipynbJson: body.ipynbJson && typeof body.ipynbJson === "object" ? body.ipynbJson : null,
      isPublicShare: Boolean(body.isPublicShare),
    })
    .returning();

  let driveMeta: { driveFileId?: string; colabUrl?: string; syncedAt?: string } | null = null;
  if (body.syncDrive && body.ipynbJson) {
    driveMeta = await saveNotebookToDrive(session.user.id, created.id, body.ipynbJson, title).catch(() => null);
  }

  return NextResponse.json(
    {
      notebook: driveMeta?.driveFileId
        ? { ...created, driveFileId: driveMeta.driveFileId, lastSyncedAt: driveMeta.syncedAt }
        : created,
      drive: driveMeta,
    },
    { status: 201 }
  );
}
