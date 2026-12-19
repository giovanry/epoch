"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : undefined,
});

export interface GoogleSignInResult {
  ok: boolean;
  error?: string;
}

async function startGoogleOAuth(
  callbackURL: string,
  scopes?: string[]
): Promise<GoogleSignInResult> {
  try {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL,
      ...(scopes && scopes.length > 0 ? { scopes } : {}),
    });
    const maybeErr = (
      result as {
        error?: {
          message?: string;
          error?: string;
          code?: string;
          status?: number;
          statusText?: string;
        } | null;
      }
    )?.error;
    if (maybeErr) {
      const statusSuffix = maybeErr.status ? ` (HTTP ${maybeErr.status})` : "";
      const detail =
        maybeErr.message ||
        maybeErr.error ||
        maybeErr.code ||
        maybeErr.statusText ||
        "Gagal memulai login Google SSO";
      return {
        ok: false,
        error: `${detail}${statusSuffix}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Gagal menghubungi endpoint Google SSO.",
    };
  }
}

export async function triggerGoogleSignIn(callbackURL = "/profile"): Promise<GoogleSignInResult> {
  return startGoogleOAuth(callbackURL);
}

/** Triggers Better Auth POST social flow requesting incremental non-sensitive `drive.file` scope. */
export async function triggerGoogleDriveConnect(
  callbackURL = "/profile"
): Promise<GoogleSignInResult> {
  return startGoogleOAuth(callbackURL, ["https://www.googleapis.com/auth/drive.file"]);
}
