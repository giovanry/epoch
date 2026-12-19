import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { saveNotebookToDrive } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { error: "Google Auth dan Neon belum dikonfigurasi pada environment ini." },
      { status: 503 }
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Login Google diperlukan untuk sinkronisasi Drive." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title || "epoch-notebook");
  const notebookId = String(body.notebookId || title);
  const ipynbJson =
    body.ipynb && typeof body.ipynb === "object"
      ? body.ipynb
      : { nbformat: 4, nbformat_minor: 5, metadata: {}, cells: [] };

  try {
    const result = await saveNotebookToDrive(session.user.id, notebookId, ipynbJson, title);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan notebook ke Google Drive." },
      { status: 400 }
    );
  }
}
