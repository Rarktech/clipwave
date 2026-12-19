"use server";

import { revalidatePath, updateTag } from "next/cache";
import { serverClient } from "@/lib/supabase/server";

export type Result = { error?: string };

// Each action is checked and logged by the database (admins only), so these stay thin.
async function run(fn: string, args: Record<string, unknown>, paths: string[], campaigns = false): Promise<Result> {
  const sb = await serverClient();
  const { error } = await sb.rpc(fn, args);
  if (error) return { error: error.message.replace(/^.*?:\s*/, "") || "Something went wrong. Please try again." };
  paths.forEach((p) => revalidatePath(p));
  revalidatePath("/admin");
  if (campaigns) updateTag("campaigns");
  return {};
}

export async function reviewCampaign(id: string, approve: boolean, note: string) {
  return run("admin_review_campaign", { p_campaign: id, p_approve: approve, p_note: note }, ["/admin/campaigns"], true);
}
export async function pauseCampaign(id: string, pause: boolean, note: string) {
  return run("admin_pause_campaign", { p_campaign: id, p_pause: pause, p_note: note }, ["/admin/campaigns"], true);
}
export async function reviewBrand(id: string, verify: boolean, note: string) {
  return run("admin_review_brand", { p_org: id, p_verify: verify, p_note: note }, ["/admin/brands"], true);
}
export async function reviewClip(id: string, status: "approved" | "rejected" | "flagged", note: string) {
  return run("admin_review_clip", { p_submission: id, p_status: status, p_note: note }, ["/admin/clips"]);
}
export async function resolveDispute(id: string, uphold: boolean, note: string) {
  return run("admin_resolve_dispute", { p_dispute: id, p_uphold: uphold, p_note: note }, ["/admin/disputes"]);
}
