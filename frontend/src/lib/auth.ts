import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL &&
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET
  );
}

function createAuthInstance(
  db: NonNullable<ReturnType<typeof getDb>>,
  clientId: string,
  clientSecret: string
) {
  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    secret: process.env.BETTER_AUTH_SECRET || "epoch-dev-fallback-secret-change-in-prod",
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    socialProviders: {
      google: {
        clientId,
        clientSecret,
        accessType: "offline",
        prompt: "select_account",
        scope: ["openid", "email", "profile"],
      },
    },
  });
}

let cachedAuth: ReturnType<typeof createAuthInstance> | null = null;

export function getAuth() {
  const db = getDb();
  if (!db || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return null;
  }
  if (!cachedAuth) {
    cachedAuth = createAuthInstance(db, process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
  }
  return cachedAuth;
}
