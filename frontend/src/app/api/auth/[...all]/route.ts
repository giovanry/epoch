import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

function unconfiguredResponse() {
  const message = "DATABASE_URL atau Google OAuth belum dikonfigurasi pada environment.";
  return NextResponse.json(
    {
      configured: false,
      message,
      error: message,
    },
    { status: 503 }
  );
}

function handleRouteError(err: unknown) {
  const message =
    err instanceof Error ? err.message : "Terjadi kesalahan internal pada layanan autentikasi.";
  return NextResponse.json(
    {
      code: "AUTH_HANDLER_ERROR",
      message,
      error: message,
    },
    { status: 500 }
  );
}

export async function GET(request: Request) {
  try {
    const auth = getAuth();
    if (!auth) return unconfiguredResponse();
    const handler = toNextJsHandler(auth);
    return await handler.GET(request);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = getAuth();
    if (!auth) return unconfiguredResponse();
    const handler = toNextJsHandler(auth);
    return await handler.POST(request);
  } catch (err) {
    return handleRouteError(err);
  }
}
