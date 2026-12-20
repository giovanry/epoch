import { Readable } from "node:stream";
import { google } from "googleapis";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { account, notebookRefs, userProfiles } from "@/db/schema";

const DRIVE_FOLDER_NAME = "Epoch Workspace";
const IPYNB_MIME = "application/x-ipynb+json";

function buildDriveClient(accessToken: string, refreshToken?: string | null) {
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  oauth2.setCredentials({
    access_token: accessToken,
    ...(refreshToken ? { refresh_token: refreshToken } : {}),
  });
  return google.drive({ version: "v3", auth: oauth2 });
}

export async function getGoogleTokensForUser(userId: string) {
  const db = getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(account)
    .where(eq(account.userId, userId));
  const googleAcc = rows.find((r) => r.providerId === "google");
  if (!googleAcc || !googleAcc.accessToken) return null;
  return {
    accessToken: googleAcc.accessToken,
    refreshToken: googleAcc.refreshToken,
    hasDriveScope: Boolean(googleAcc.scope?.includes("drive.file")),
  };
}

export async function ensureEpochFolder(
  accessToken: string,
  refreshToken?: string | null
): Promise<string> {
  const drive = buildDriveClient(accessToken, refreshToken);
  const existing = await drive.files.list({
    q: `name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name)",
    pageSize: 1,
  });

  const existingId = existing.data.files?.[0]?.id;
  if (existingId) return existingId;

  const created = await drive.files.create({
    requestBody: {
      name: DRIVE_FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
    },
    fields: "id",
  });

  if (!created.data.id) {
    throw new Error("Gagal membuat folder Epoch Workspace di Google Drive.");
  }
  return created.data.id;
}

export async function saveNotebookToDrive(
  userId: string,
  notebookId: string,
  ipynbJson: Record<string, unknown>,
  title = "notebook"
): Promise<{ driveFileId: string; colabUrl: string; syncedAt: string }> {
  const db = getDb();
  if (!db) throw new Error("Database Neon belum dikonfigurasi.");

  const tokens = await getGoogleTokensForUser(userId);
  if (!tokens) throw new Error("Akun Google Drive belum terhubung.");

  const profileRows = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId));
  let folderId = profileRows[0]?.driveFolderId ?? null;
  if (!folderId) {
    folderId = await ensureEpochFolder(tokens.accessToken, tokens.refreshToken);
    if (profileRows[0]) {
      await db
        .update(userProfiles)
        .set({ driveFolderId: folderId, updatedAt: new Date() })
        .where(eq(userProfiles.userId, userId));
    }
  }

  const drive = buildDriveClient(tokens.accessToken, tokens.refreshToken);
  const payloadStr = JSON.stringify(ipynbJson, null, 2);
  const media = {
    mimeType: IPYNB_MIME,
    body: Readable.from([payloadStr]),
  };

  const existingRefs = await db
    .select()
    .from(notebookRefs)
    .where(eq(notebookRefs.id, notebookId))
    .catch(() => []);

  const existingDriveId = existingRefs[0]?.driveFileId;
  let driveFileId: string;

  if (existingDriveId) {
    const updated = await drive.files.update({
      fileId: existingDriveId,
      media,
      fields: "id",
    });
    driveFileId = updated.data.id || existingDriveId;
  } else {
    const safeName = title.replace(/[^a-zA-Z0-9._-]+/g, "_");
    const created = await drive.files.create({
      requestBody: {
        name: safeName.endsWith(".ipynb") ? safeName : `${safeName}.ipynb`,
        parents: [folderId],
        mimeType: IPYNB_MIME,
      },
      media,
      fields: "id",
    });
    driveFileId = created.data.id!;
  }

  const now = new Date();
  if (existingRefs[0]) {
    await db
      .update(notebookRefs)
      .set({ driveFileId, title, lastSyncedAt: now, updatedAt: now })
      .where(eq(notebookRefs.id, notebookId));
  } else {
    await db.insert(notebookRefs).values({
      userId,
      title,
      driveFileId,
      lastSyncedAt: now,
    });
  }

  return {
    driveFileId,
    colabUrl: getColabLink(driveFileId),
    syncedAt: now.toISOString(),
  };
}

export async function loadNotebookFromDrive(userId: string, driveFileId: string) {
  const tokens = await getGoogleTokensForUser(userId);
  if (!tokens) throw new Error("Akun Google Drive belum terhubung.");
  const drive = buildDriveClient(tokens.accessToken, tokens.refreshToken);
  const res = await drive.files.get(
    { fileId: driveFileId, alt: "media" },
    { responseType: "json" }
  );
  return res.data;
}

export async function deleteNotebookFromDrive(userId: string, driveFileId: string) {
  const tokens = await getGoogleTokensForUser(userId);
  if (!tokens) return;
  const drive = buildDriveClient(tokens.accessToken, tokens.refreshToken);
  await drive.files.delete({ fileId: driveFileId }).catch(() => null);
}

export function getColabLink(driveFileId: string): string {
  return `https://colab.research.google.com/drive/${driveFileId}`;
}
