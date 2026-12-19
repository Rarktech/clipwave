import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase/public";
import type { Campaign, Platform, Rate } from "@/lib/campaigns";
import type { Owner } from "@/lib/owners";

// Public campaign and brand data, read from Supabase and cached for a few minutes.
// Call revalidateTag("campaigns") after anything that changes these rows.

const CAMPAIGN_COLS =
  "slug, title, category, format, rate_kind, rate_min_kobo, rate_max_kobo, min_views_to_pay, fast_review, budget_kobo, paid_kobo, creators_count, views_total, platforms, thumb, created_at, brief, organizations!inner(slug, name, verified, hue)";

type Row = {
  slug: string;
  title: string;
  category: string;
  format: "clipping" | "ugc" | null;
  rate_kind: "fixed" | "range" | "by_country";
  rate_min_kobo: number;
  rate_max_kobo: number | null;
  min_views_to_pay: number;
  fast_review: boolean;
  budget_kobo: number;
  paid_kobo: number;
  creators_count: number;
  views_total: number;
  platforms: Platform[];
  thumb: string[];
  created_at: string;
  brief: string | null;
  organizations: { slug: string; name: string; verified: boolean; hue: number };
};

const naira = (kobo: number | null) => Math.round((kobo ?? 0) / 100);
const DAY = 86_400_000;

function rate(r: Row): Rate {
  if (r.rate_kind === "range") return { kind: "range", minPerK: naira(r.rate_min_kobo), maxPerK: naira(r.rate_max_kobo) };
  if (r.rate_kind === "by_country") return { kind: "by_country", nigeriaPerK: naira(r.rate_min_kobo), restPerK: naira(r.rate_max_kobo) };
  return { kind: "fixed", perK: naira(r.rate_min_kobo) };
}

export type DbCampaign = Campaign & { views: number; brief: string | null; ownerSlug: string };

function toCampaign(r: Row, now: number): DbCampaign {
  const o = r.organizations;
  return {
    id: r.slug,
    title: r.title,
    owner: { name: o.name, verified: o.verified, hue: o.hue },
    ownerSlug: o.slug,
    category: r.category,
    daysLive: Math.max(0, Math.floor((now - Date.parse(r.created_at)) / DAY)),
    platforms: r.platforms,
    rate: rate(r),
    budget: naira(r.budget_kobo),
    paid: naira(r.paid_kobo),
    creators: r.creators_count,
    minViewsToPay: r.min_views_to_pay,
    fastReview: r.fast_review,
    format: r.format ?? undefined,
    thumb: [r.thumb[0], r.thumb[1]],
    views: r.views_total,
    brief: r.brief,
  };
}

/** Live campaigns, newest money first. */
export async function getCampaigns(): Promise<DbCampaign[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("campaigns");
  const { data, error } = await publicClient()
    .from("campaigns")
    .select(CAMPAIGN_COLS)
    .eq("status", "live")
    .order("budget_kobo", { ascending: false })
    .returns<Row[]>();
  if (error) throw new Error(`Could not load campaigns: ${error.message}`);
  const now = Date.now();
  return data.map((r) => toCampaign(r, now));
}

/** Any launched campaign (live, paused or ended) by its slug. */
export async function getCampaign(slug: string): Promise<DbCampaign | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("campaigns", `campaign:${slug}`);
  const { data, error } = await publicClient().from("campaigns").select(CAMPAIGN_COLS).eq("slug", slug).returns<Row[]>().maybeSingle();
  if (error) throw new Error(`Could not load campaign: ${error.message}`);
  return data ? toCampaign(data as Row, Date.now()) : null;
}

type OrgRow = {
  slug: string;
  name: string;
  verified: boolean;
  hue: number;
  about: string | null;
  website: string | null;
  telegram_name: string | null;
  telegram_members: number | null;
  created_at: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Public brand pages with their launched campaigns. */
export async function getOwners(): Promise<Owner[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("campaigns", "owners");
  const [orgs, list] = await Promise.all([
    publicClient().from("organizations").select("slug, name, verified, hue, about, website, telegram_name, telegram_members, created_at").returns<OrgRow[]>(),
    getCampaigns(),
  ]);
  if (orgs.error) throw new Error(`Could not load brands: ${orgs.error.message}`);
  return orgs.data.map((o) => {
    const mine = list.filter((c) => c.ownerSlug === o.slug);
    const since = new Date(o.created_at);
    return {
      slug: o.slug,
      name: o.name,
      verified: o.verified,
      hue: o.hue,
      about: o.about ?? "",
      telegram: { name: o.telegram_name ?? `${o.name} Clippers`, members: o.telegram_members ?? 0 },
      website: o.website ?? undefined,
      since: `${MONTHS[since.getUTCMonth()]} ${since.getUTCFullYear()}`,
      spent: mine.reduce((s, c) => s + c.paid, 0),
      views: mine.reduce((s, c) => s + c.views, 0),
      creators: mine.reduce((s, c) => s + c.creators, 0),
      lastChange: mine.length ? `${Math.min(...mine.map((c) => c.daysLive))} days ago` : "No campaigns yet",
      campaigns: mine,
    };
  });
}

export async function getOwner(slug: string): Promise<Owner | null> {
  const all = await getOwners();
  return all.find((o) => o.slug === slug) ?? null;
}
