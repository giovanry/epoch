import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

function unconfiguredResponse() {
  return NextResponse.json(
    {
      configured: false,
      error: "DATABASE_URL atau Google OAuth belum dikonfigurasi pada environment.",
    },
    { status: 503 }
  );
}

export async function GET(request: Request) {
  const auth = getAuth();
  if (!auth) return unconfiguredResponse();
  const handler = toNextJsHandler(auth);
  return handler.GET(request);
}

export async function POST(request: Request) {
  const auth = getAuth();
  if (!auth) return unconfiguredResponse();
  const handler = toNextJsHandler(auth);
  return handler.POST(request);
}
