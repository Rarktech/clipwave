import type { User } from "@supabase/supabase-js";
import { homeFor, safeNext } from "@/lib/auth-routes";

export { homeFor, safeNext };
import { browserClient } from "@/lib/supabase/client";
import { readAccount, saveAccount, ACCOUNT_KEY, type Account, type Role } from "@/lib/account";

/** Keep the local account cache (used by menus and onboarding) in step with the signed-in user. */
export function cacheUser(user: User) {
  const prev = readAccount();
  const m = user.user_metadata ?? {};
  const base: Account = prev && prev.email === user.email ? prev : { email: user.email ?? "" };
  saveAccount({ ...base, email: user.email ?? base.email, role: (m.role as Role) ?? base.role, onboarded: !!m.onboarded || base.onboarded });
}

export async function signOut() {
  await browserClient().auth.signOut();
  localStorage.removeItem(ACCOUNT_KEY);
  window.dispatchEvent(new Event("accountchange"));
}

/** Friendly wording for Supabase auth errors, matched on Supabase's error codes. */
export function authMessage(err: { message?: string; code?: string; status?: number } | null | undefined) {
  if (!err) return "";
  const m = (err.message ?? "").toLowerCase();
  switch (err.code) {
    case "otp_disabled":
    case "signup_disabled":
      return "No account uses this email yet. Create one instead.";
    case "otp_expired":
      return "That code is wrong or has expired. Check it or send a new one.";
    case "email_address_invalid":
      return "That email address can't receive codes. Check it, or use another one.";
    case "email_address_not_authorized":
      return "Email sending isn't set up yet, so codes can't be sent to this address.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many codes sent. Wait a minute, then try again.";
    case "validation_failed":
      if (m.includes("provider is not enabled")) return "Google sign-in isn't switched on yet. Use your email for now.";
  }
  if (m.includes("signups not allowed")) return "No account uses this email yet. Create one instead.";
  if (m.includes("provider is not enabled")) return "Google sign-in isn't switched on yet. Use your email for now.";
  if (err.status === 429) return "Too many codes sent. Wait a minute, then try again.";
  if (m.includes("token has expired or is invalid")) return "That code is wrong or has expired. Check it or send a new one.";
  return "Something went wrong. Please try again.";
}
