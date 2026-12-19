"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : undefined,
});

export async function triggerGoogleSignIn(callbackURL = "/profile") {
  return authClient.signIn.social({
    provider: "google",
    callbackURL,
  });
}

// Incremental OAuth request adding the non-sensitive drive.file scope without breaking guest/login state.
export function buildGoogleDriveAuthorizeUrl(): string {
  return `/api/auth/sign-in/social?provider=google&scopes=${encodeURIComponent(
    "https://www.googleapis.com/auth/drive.file"
  )}`;
}
