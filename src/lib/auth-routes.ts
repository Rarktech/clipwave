import type { User } from "@supabase/supabase-js";

// Pure routing rules shared by the proxy, the auth callback and the sign-in screen.

/** Where a signed-in user lands: onboarding until it is finished, then their side of the app. */
export function homeFor(user: Pick<User, "user_metadata">) {
  const m = user.user_metadata ?? {};
  if (!m.onboarded) return "/onboarding";
  return m.role === "brand" ? "/brand" : "/home";
}

/** Only allow redirects back into this site. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

/** Pages anyone can open without signing in. */
export function isPublicPath(path: string) {
  return path === "/" || /^\/(creators|discover|campaigns|b|login|signup|auth)(\/|$)/.test(path);
}
