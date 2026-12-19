import { browserClient } from "@/lib/supabase/client";
import type { Account } from "@/lib/account";

/** Returns an error message, or "" if the username can be used by this user. */
export async function checkUsername(username: string): Promise<string> {
  const sb = browserClient();
  const [{ data: auth }, taken, reserved] = await Promise.all([
    sb.auth.getUser(),
    sb.from("profiles").select("id").eq("username", username).maybeSingle(),
    sb.from("reserved_usernames").select("username").eq("username", username).maybeSingle(),
  ]);
  if (reserved.data) return "That username is taken.";
  if (taken.data && taken.data.id !== auth.user?.id) return "That username is taken.";
  return "";
}

/** The signed-in user's email, for the onboarding header. */
export async function currentEmail() {
  const { data } = await browserClient().auth.getUser();
  return data.user?.email ?? null;
}

/**
 * Saves everything onboarding collected and marks the account as onboarded.
 * Returns an error message, or "" on success.
 */
export async function saveOnboarding(a: Account, addBrand: boolean): Promise<string> {
  const sb = browserClient();
  const { data: auth } = await sb.auth.getUser();
  const user = auth.user;
  if (!user) return "Your session ended. Log in again to finish.";

  const role = addBrand ? "both" : a.role ?? "creator";
  const creator = role !== "brand" ? a.creator : undefined;
  const brand = role !== "creator" ? a.brand : undefined;

  if (!addBrand) {
    const { error } = await sb
      .from("profiles")
      .update({
        username: creator?.username || null,
        display_name: creator?.displayName.trim() || brand?.name.trim() || null,
        account_type: role,
        role: role === "brand" ? "brand" : "clipper",
        language: creator?.language ?? null,
        interests: creator?.interests ?? [],
        claimed_socials: creator?.socials ?? {},
        onboarded_at: new Date().toISOString(),
      })
      .eq("id", user.id);
    if (error) return error.code === "23505" ? "That username is taken. Go back and pick another." : "Couldn't save your profile. Please try again.";

    if (creator?.bank && /^\d{10}$/.test(creator.bank.number)) {
      const { error: bankError } = await sb.from("payout_accounts").upsert({
        profile_id: user.id,
        bank: creator.bank.bank,
        account_number: creator.bank.number,
        account_name: creator.bank.name,
        updated_at: new Date().toISOString(),
      });
      if (bankError) return "Couldn't save your bank account. Please try again.";
    }
  }

  if (brand) {
    const { data: orgId, error } = await sb.rpc("create_brand", {
      p_name: brand.name,
      p_kind: brand.kind,
      p_category: brand.category,
      p_website: brand.website,
      p_rc: brand.rc,
    });
    if (error || !orgId) return error?.message?.includes("up to 5") ? "You can own up to 5 brands." : "Couldn't create your brand. Please try again.";
    const invites = brand.invites.filter((i) => /^\S+@\S+\.\S{2,}$/.test(i.email));
    if (invites.length) {
      await sb.from("org_invites").insert(
        invites.map((i) => ({ org_id: orgId, email: i.email.toLowerCase(), role: i.role === "Finance" ? "finance" : i.role === "Admin" ? "owner" : "reviewer", invited_by: user.id })),
      );
    }
  }

  // The proxy routes on these claims, so refresh the session once they change.
  const { error } = await sb.auth.updateUser({ data: { onboarded: true, role } });
  if (error) return "Couldn't finish setting up. Please try again.";
  await sb.auth.refreshSession();
  return "";
}
