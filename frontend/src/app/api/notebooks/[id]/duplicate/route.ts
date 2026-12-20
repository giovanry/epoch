import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notebookRefs } from "@/db/schema";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request, context: { params: { id: string } }) {
  const id = context.params.id;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Notebook sumber tidak ditemukan." }, { status: 404 });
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

  const rows = await db.select().from(notebookRefs).where(eq(notebookRefs.id, id)).limit(1);
  const src = rows[0];
  if (!src || (!src.isPublicShare && src.userId !== session.user.id)) {
    return NextResponse.json({ error: "Notebook sumber tidak ditemukan atau akses ditolak." }, { status: 404 });
  }

  const [copy] = await db
    .insert(notebookRefs)
    .values({
      userId: session.user.id,
      title: `${src.title} (Salinan)`,
      description: src.description,
      category: src.category,
      tags: src.tags,
      sourceLabel: src.sourceLabel,
      sourceUrl: src.sourceUrl,
      linkedCurriculumId: src.linkedCurriculumId,
      linkedRoadmapNodeId: src.linkedRoadmapNodeId,
      defaultRuntime: src.defaultRuntime,
      attachedDatasets: src.attachedDatasets,
      versions: [],
      ipynbJson: src.ipynbJson,
      isPublicShare: false,
    })
    .returning();

  return NextResponse.json({ notebook: copy }, { status: 201 });
}
