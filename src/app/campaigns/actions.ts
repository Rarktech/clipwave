"use server";

import { revalidatePath, updateTag } from "next/cache";
import { serverClient } from "@/lib/supabase/server";
import { parseClipUrl } from "@/lib/clip-url";
import { PLATFORM_NAME, type Platform } from "@/lib/campaigns";

type Result = { ok: true } | { ok: false; error: string };

async function campaignFor(slug: string) {
  const sb = await serverClient();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return { sb, user: null, campaign: null } as const;
  const { data: campaign } = await sb.from("campaigns").select("id, status, platforms").eq("slug", slug)
    .maybeSingle<{ id: string; status: string; platforms: Platform[] }>();
  return { sb, user: auth.user, campaign } as const;
}

export async function joinCampaign(slug: string): Promise<Result> {
  const { sb, user, campaign } = await campaignFor(slug);
  if (!user) return { ok: false, error: "Log in to join this campaign." };
  if (!campaign) return { ok: false, error: "This campaign no longer exists." };
  if (campaign.status !== "live") return { ok: false, error: "This campaign isn't taking new creators right now." };
  const { error } = await sb.from("campaign_members").insert({ campaign_id: campaign.id, clipper_id: user.id });
  if (error && error.code !== "23505") return { ok: false, error: "Couldn't join. Please try again." };
  updateTag("campaigns");
  return { ok: true };
}

export async function leaveCampaign(slug: string): Promise<Result> {
  const { sb, user, campaign } = await campaignFor(slug);
  if (!user || !campaign) return { ok: false, error: "Couldn't leave. Please try again." };
  const { data, error } = await sb.from("campaign_members").delete().eq("campaign_id", campaign.id).eq("clipper_id", user.id).select("campaign_id");
  if (error) return { ok: false, error: "Couldn't leave. Please try again." };
  if (!data?.length) return { ok: false, error: "You can't leave a campaign you've already submitted clips to." };
  updateTag("campaigns");
  return { ok: true };
}

export async function submitClip(slug: string, link: string): Promise<Result> {
  const { sb, user, campaign } = await campaignFor(slug);
  if (!user) return { ok: false, error: "Log in to submit a clip." };
  if (!campaign) return { ok: false, error: "This campaign no longer exists." };
  if (campaign.status !== "live") return { ok: false, error: "This campaign isn't taking clips right now." };
  const parsed = parseClipUrl(link);
  if (!parsed) return { ok: false, error: "Paste the link to a single post, like a TikTok video or an Instagram Reel." };
  if (!campaign.platforms.includes(parsed.platform)) {
    return { ok: false, error: `This campaign doesn't accept ${PLATFORM_NAME[parsed.platform]} posts. It takes ${campaign.platforms.map((p) => PLATFORM_NAME[p]).join(", ")}.` };
  }
  const { data: member } = await sb.from("campaign_members").select("campaign_id").eq("campaign_id", campaign.id).eq("clipper_id", user.id).maybeSingle();
  if (!member) return { ok: false, error: "Join the campaign before submitting." };
  const { error } = await sb.from("submissions").insert({ campaign_id: campaign.id, clipper_id: user.id, platform: parsed.platform, post_url: parsed.url });
  if (error) return { ok: false, error: error.code === "23505" ? "That post has already been submitted." : "Couldn't submit. Please try again." };
  updateTag("campaigns");
  return { ok: true };
}

/** Appeal a rejected clip. The database checks it is the caller's own rejected clip and allows one appeal. */
export async function appealClip(submissionId: string, reason: string): Promise<{ error?: string }> {
  const sb = await serverClient();
  const { data } = await sb.auth.getUser();
  if (!data.user) return { error: "Log in to appeal." };
  const { error } = await sb.rpc("open_dispute", { p_submission: submissionId, p_reason: reason });
  if (error) return { error: error.message || "Couldn't send your appeal. Please try again." };
  revalidatePath("/submissions");
  return {};
}
