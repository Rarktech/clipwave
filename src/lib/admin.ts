import "server-only";
import { notFound } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import type { Platform } from "@/lib/campaigns";

/** The signed-in admin's Supabase client. Anyone else gets a 404, so the area stays hidden. Call inside Suspense. */
export async function requireAdmin() {
  const sb = await serverClient();
  const { data } = await sb.rpc("is_admin");
  if (data !== true) notFound();
  return sb;
}

type Org = { name: string; slug: string; verified: boolean; hue: number };
type Person = { username: string | null; display_name: string | null } | null;
export const who = (p: Person) => p?.display_name || (p?.username ? `@${p.username}` : "Unknown creator");

export type Overview = {
  campaigns_in_review: number; brands_pending: number; brands_unverified: number; clips_flagged: number;
  disputes_open: number; campaigns_live: number; creators: number; brands: number;
};
export type AdminAction = { id: number; action: string; target_type: string; note: string | null; created_at: string; profiles: Person };

export async function getOverview() {
  const sb = await requireAdmin();
  const [o, log] = await Promise.all([
    sb.rpc("admin_overview").returns<Overview>(),
    sb.from("admin_actions").select("id, action, target_type, note, created_at, profiles(username, display_name)")
      .order("created_at", { ascending: false }).limit(15).returns<AdminAction[]>(),
  ]);
  return { overview: o.data as unknown as Overview, log: log.data ?? [], now: Date.now() };
}

export type AdminCampaign = {
  id: string; slug: string; title: string; category: string; brief: string | null; status: string;
  budget_kobo: number; rate_min_kobo: number; rate_max_kobo: number | null; platforms: Platform[];
  review_note: string | null; admin_paused: boolean; created_at: string; organizations: Org;
};
const CAMPAIGN_COLS = "id, slug, title, category, brief, status, budget_kobo, rate_min_kobo, rate_max_kobo, platforms, review_note, admin_paused, created_at, organizations(name, slug, verified, hue)";

export async function getAdminCampaigns() {
  const sb = await requireAdmin();
  const [review, running] = await Promise.all([
    sb.from("campaigns").select(CAMPAIGN_COLS).eq("status", "in_review").order("created_at").returns<AdminCampaign[]>(),
    sb.from("campaigns").select(CAMPAIGN_COLS).in("status", ["live", "paused"]).order("created_at", { ascending: false }).limit(100).returns<AdminCampaign[]>(),
  ]);
  return { review: review.data ?? [], running: running.data ?? [], now: Date.now() };
}

export type AdminBrand = {
  id: string; slug: string; name: string; verified: boolean; kyb: string; rc_number: string | null; website: string | null;
  category: string | null; kind: string | null; kyb_note: string | null; hue: number; created_at: string;
};
export async function getAdminBrands() {
  const sb = await requireAdmin();
  const { data } = await sb.from("organizations")
    .select("id, slug, name, verified, kyb, rc_number, website, category, kind, kyb_note, hue, created_at")
    .order("verified").order("created_at", { ascending: false }).limit(200).returns<AdminBrand[]>();
  return { brands: data ?? [], now: Date.now() };
}

export type AdminClip = {
  id: string; post_url: string; platform: Platform; status: string; views: number; flag_reason: string | null; reject_reason: string | null;
  created_at: string; campaigns: { title: string; slug: string; organizations: { name: string } }; profiles: Person;
};
const CLIP_COLS = "id, post_url, platform, status, views, flag_reason, reject_reason, created_at, campaigns!inner(title, slug, organizations(name)), profiles(username, display_name)";
export async function getAdminClips() {
  const sb = await requireAdmin();
  const [flagged, recent] = await Promise.all([
    sb.from("submissions").select(CLIP_COLS).eq("status", "flagged").order("created_at").returns<AdminClip[]>(),
    sb.from("submissions").select(CLIP_COLS).neq("status", "flagged").order("created_at", { ascending: false }).limit(50).returns<AdminClip[]>(),
  ]);
  return { flagged: flagged.data ?? [], recent: recent.data ?? [], now: Date.now() };
}

export type AdminDispute = {
  id: string; reason: string; status: string; resolution: string | null; created_at: string; resolved_at: string | null;
  submissions: { post_url: string; platform: Platform; reject_reason: string | null; campaigns: { title: string; slug: string } };
  profiles: Person;
};
export async function getAdminDisputes() {
  const sb = await requireAdmin();
  const cols = "id, reason, status, resolution, created_at, resolved_at, submissions!inner(post_url, platform, reject_reason, campaigns!inner(title, slug)), profiles!disputes_clipper_id_fkey(username, display_name)";
  const [open, closed] = await Promise.all([
    sb.from("disputes").select(cols).eq("status", "open").order("created_at").returns<AdminDispute[]>(),
    sb.from("disputes").select(cols).neq("status", "open").order("resolved_at", { ascending: false }).limit(30).returns<AdminDispute[]>(),
  ]);
  return { open: open.data ?? [], closed: closed.data ?? [], now: Date.now() };
}
