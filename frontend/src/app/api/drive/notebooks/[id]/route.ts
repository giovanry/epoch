import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { loadNotebookFromDrive, saveNotebookToDrive } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: { id: string } }
) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Google Drive belum dikonfigurasi." }, { status: 503 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const data = await loadNotebookFromDrive(session.user.id, context.params.id);
    return NextResponse.json({ notebook: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca berkas Drive." },
      { status: 400 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Google Drive belum dikonfigurasi." }, { status: 503 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title || "epoch-notebook");
  const ipynbJson =
    body.ipynb && typeof body.ipynb === "object"
      ? body.ipynb
      : { nbformat: 4, nbformat_minor: 5, metadata: {}, cells: [] };

  try {
    const result = await saveNotebookToDrive(session.user.id, context.params.id, ipynbJson, title);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyinkronkan berkas Drive." },
      { status: 400 }
    );
  }
}
