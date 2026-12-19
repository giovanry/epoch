"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : undefined,
});

export interface GoogleSignInResult {
  ok: boolean;
  error?: string;
}

export async function triggerGoogleSignIn(callbackURL = "/profile"): Promise<GoogleSignInResult> {
  try {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
    const maybeErr = (result as { error?: { message?: string; statusText?: string } | null })?.error;
    if (maybeErr) {
      return {
        ok: false,
        error: maybeErr.message || maybeErr.statusText || "Gagal memulai login Google SSO.",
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

// Incremental OAuth request adding the non-sensitive drive.file scope without breaking guest/login state.
export function buildGoogleDriveAuthorizeUrl(): string {
  return `/api/auth/sign-in/social?provider=google&scopes=${encodeURIComponent(
    "https://www.googleapis.com/auth/drive.file"
  )}`;
}
