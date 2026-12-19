import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, isDatabaseConfigured } from "@/db";
import * as schema from "@/db/schema";

export function resolveAuthBaseUrl(): string {
  const explicit = process.env.BETTER_AUTH_URL?.trim().replace(/\/+$/, "");
  if (explicit) return explicit;
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) return `https://${prodHost}`;
  const previewHost = process.env.VERCEL_URL?.trim();
  if (previewHost) return `https://${previewHost}`;
  return "http://localhost:3000";
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    isDatabaseConfigured() &&
      process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

/** Non-secret diagnostic flags so `/profile` can explain missing Vercel env or callback mismatches. */
export function getAuthDiagnostics() {
  const baseUrl = resolveAuthBaseUrl();
  const hasDatabase = isDatabaseConfigured();
  const hasGoogleClientId = Boolean(process.env.GOOGLE_CLIENT_ID?.trim());
  const hasGoogleClientSecret = Boolean(process.env.GOOGLE_CLIENT_SECRET?.trim());
  const hasAuthSecret = Boolean(process.env.BETTER_AUTH_SECRET?.trim());

  return {
    configured: hasDatabase && hasGoogleClientId && hasGoogleClientSecret,
    hasDatabase,
    hasGoogleClientId,
    hasGoogleClientSecret,
    hasAuthSecret,
    callbackUrl: `${baseUrl}/api/auth/callback/google`,
  };
}

function createAuthInstance(
  db: NonNullable<ReturnType<typeof getDb>>,
  clientId: string,
  clientSecret: string
) {
  const baseURL = resolveAuthBaseUrl();
  const trustedOrigins = Array.from(
    new Set([
      baseURL,
      "http://localhost:3000",
      "https://*.vercel.app",
      ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL.trim()}`] : []),
    ])
  );

  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    secret: process.env.BETTER_AUTH_SECRET?.trim() || "epoch-dev-fallback-secret-change-in-prod",
    baseURL,
    trustedOrigins,
    socialProviders: {
      google: {
        clientId,
        clientSecret,
        accessType: "offline",
        prompt: "select_account",
      },
    },
  });
}

let cachedAuth: ReturnType<typeof createAuthInstance> | null = null;

export function getAuth() {
  const db = getDb();
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!db || !clientId || !clientSecret) {
    return null;
  }
  if (!cachedAuth) {
    cachedAuth = createAuthInstance(db, clientId, clientSecret);
  }
  return cachedAuth;
}
