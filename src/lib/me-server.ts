import "server-only";
import { serverClient } from "@/lib/supabase/server";
import { PROFILE_COLS, type Me, type MyProfile } from "@/lib/me-types";
import { getCampaign, getCampaigns, type DbCampaign } from "@/lib/data";
import type { Platform } from "@/lib/campaigns";
import type { Submission } from "@/lib/me";

/** The signed-in user with their profile, read with their own session. Reads cookies, so call it inside Suspense. */
export async function getMe(): Promise<Me | null> {
  const sb = await serverClient();
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const [profile, brand] = await Promise.all([
    sb.from("profiles").select(PROFILE_COLS).eq("id", user.id).maybeSingle<MyProfile>(),
    sb.from("org_members").select("organizations(slug, name)").eq("profile_id", user.id).eq("role", "owner").limit(1)
      .maybeSingle<{ organizations: { slug: string; name: string } | null }>(),
  ]);
  return { id: user.id, email: user.email ?? "", profile: profile.data, brand: brand.data?.organizations ?? null };
}

const DAY = 86_400_000;

/** Look campaigns up by slug: the live list first, then one by one for paused or ended ones. */
async function campaignsBySlug(slugs: string[]) {
  const live = new Map<string, DbCampaign>((await getCampaigns()).map((c) => [c.id, c]));
  const missing = [...new Set(slugs.filter((s) => !live.has(s)))];
  const extra = await Promise.all(missing.map((s) => getCampaign(s)));
  extra.forEach((c) => c && live.set(c.id, c));
  return live;
}

/** Campaigns the signed-in user has joined, newest first. Call inside Suspense. */
export async function getMyJoined(): Promise<{ campaign: DbCampaign; joinedDaysAgo: number }[]> {
  const sb = await serverClient();
  const { data } = await sb.from("campaign_members").select("joined_at, campaigns!inner(slug)").order("joined_at", { ascending: false })
    .returns<{ joined_at: string; campaigns: { slug: string } }[]>();
  const rows = data ?? [];
  const bySlug = await campaignsBySlug(rows.map((r) => r.campaigns.slug));
  const now = Date.now();
  return rows.flatMap((r) => {
    const campaign = bySlug.get(r.campaigns.slug);
    return campaign ? [{ campaign, joinedDaysAgo: Math.max(0, Math.floor((now - Date.parse(r.joined_at)) / DAY)) }] : [];
  });
}

type SubRow = { id: string; platform: Platform; post_url: string; status: "pending" | "approved" | "rejected" | "flagged"; reject_reason: string | null; views: number; created_at: string; campaigns: { slug: string } };

/** The signed-in user's submissions. Earnings per clip arrive with the payout ledger; until then they show as 0. */
export async function getMySubmissions(): Promise<Submission[]> {
  const sb = await serverClient();
  const { data } = await sb.from("submissions").select("id, platform, post_url, status, reject_reason, views, created_at, campaigns!inner(slug)")
    .order("created_at", { ascending: false }).returns<SubRow[]>();
  const rows = data ?? [];
  const [bySlug, disputes] = await Promise.all([
    campaignsBySlug(rows.map((r) => r.campaigns.slug)),
    sb.from("disputes").select("submission_id, status, resolution, created_at").order("created_at")
      .returns<{ submission_id: string; status: "open" | "upheld" | "denied"; resolution: string | null }[]>(),
  ]);
  const appeals = new Map((disputes.data ?? []).map((d) => [d.submission_id, { status: d.status, resolution: d.resolution }]));
  const now = Date.now();
  return rows.flatMap((r) => {
    const campaign = bySlug.get(r.campaigns.slug);
    if (!campaign) return [];
    return [{
      id: r.id,
      campaign,
      platform: r.platform,
      caption: r.post_url.replace(/^https?:\/\/(www\.)?/, ""),
      url: r.post_url,
      daysAgo: Math.max(0, Math.floor((now - Date.parse(r.created_at)) / DAY)),
      views: Number(r.views),
      earned: 0,
      status: r.status === "flagged" ? "pending" : r.status,
      kind: "clip" as const,
      note: r.reject_reason ?? undefined,
      appeal: appeals.get(r.id),
    }];
  });
}
