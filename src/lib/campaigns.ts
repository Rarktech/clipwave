export type Platform = "tiktok" | "instagram" | "youtube" | "x" | "facebook";

export type Rate =
  | { kind: "fixed"; perK: number }
  | { kind: "range"; minPerK: number; maxPerK: number }
  | { kind: "by_country"; nigeriaPerK: number; restPerK: number };

export type Campaign = {
  id: string;
  title: string;
  owner: { name: string; verified: boolean; hue: number };
  category: string;
  daysLive: number;
  platforms: Platform[];
  rate: Rate;
  budget: number; // naira
  paid: number; // naira
  creators: number;
  minViewsToPay: number;
  fastReview: boolean;
  /** Clipping (cut existing footage) or UGC (make original content) */
  format?: "clipping" | "ugc";
  /** Fallback thumbnail colours, used when there is no cover image */
  thumb: [string, string];
  /** Cover image the brand uploaded (URL) */
  cover?: string;
};

// Mock data until Supabase is wired up. Names are invented.
export const campaigns: Campaign[] = [
  { id: "afrobeats-summer-drop", title: "Afrobeats Summer Drop — clip the hook", owner: { name: "Lagos Sound Co.", verified: true, hue: 280 }, category: "Music", daysLive: 6, platforms: ["tiktok", "instagram", "youtube"], rate: { kind: "fixed", perK: 1500 }, budget: 25_000_000, paid: 9_800_000, creators: 412, minViewsToPay: 1000, fastReview: true, thumb: ["#2a1446", "#7c3aed"] },
  { id: "nollywood-trailer-cuts", title: "Nollywood Trailer Cuts: \"Ojuju Road\"", owner: { name: "Ember Pictures", verified: true, hue: 20 }, category: "Film", daysLive: 21, platforms: ["tiktok", "instagram", "youtube", "x"], rate: { kind: "range", minPerK: 800, maxPerK: 2000 }, budget: 12_000_000, paid: 8_400_000, creators: 233, minViewsToPay: 1000, fastReview: true, thumb: ["#3b1414", "#b45309"] },
  { id: "fintech-app-ugc", title: "Kudi App — silent UGC slideshows", owner: { name: "Kudi", verified: false, hue: 150 }, category: "Finance", daysLive: 35, platforms: ["tiktok", "instagram"], rate: { kind: "fixed", perK: 3000 }, budget: 3_000_000, paid: 420_000, creators: 49, minViewsToPay: 1500, fastReview: false, format: "ugc", thumb: ["#0f2b22", "#10b981"] },
  { id: "comedy-skits-weekly", title: "Weekly Comedy Skits Clipping", owner: { name: "Gidi Laughs", verified: true, hue: 45 }, category: "Entertainment", daysLive: 14, platforms: ["tiktok", "youtube", "facebook"], rate: { kind: "by_country", nigeriaPerK: 1000, restPerK: 2500 }, budget: 8_000_000, paid: 2_000_000, creators: 131, minViewsToPay: 1000, fastReview: true, thumb: ["#3a2a0a", "#f59e0b"] },
  { id: "super-eagles-highlights", title: "Match-day reactions & highlights", owner: { name: "Pitchside NG", verified: false, hue: 120 }, category: "Sports", daysLive: 9, platforms: ["tiktok", "x", "youtube"], rate: { kind: "fixed", perK: 1200 }, budget: 6_000_000, paid: 5_100_000, creators: 269, minViewsToPay: 500, fastReview: false, thumb: ["#0b2a12", "#16a34a"] },
  { id: "podcast-clips-honest-talk", title: "Honest Talk Podcast — viral clips", owner: { name: "Honest Talk", verified: true, hue: 200 }, category: "Podcast", daysLive: 48, platforms: ["tiktok", "instagram", "youtube"], rate: { kind: "fixed", perK: 1000 }, budget: 15_000_000, paid: 13_600_000, creators: 414, minViewsToPay: 1000, fastReview: false, thumb: ["#0c1f33", "#2563eb"] },
  { id: "street-food-tour", title: "Street Food Tour Lagos — shorts", owner: { name: "Chop Life Media", verified: false, hue: 10 }, category: "Lifestyle", daysLive: 3, platforms: ["tiktok", "instagram"], rate: { kind: "range", minPerK: 600, maxPerK: 1200 }, budget: 2_500_000, paid: 60_000, creators: 18, minViewsToPay: 1000, fastReview: true, format: "ugc", thumb: ["#3a140c", "#ef4444"] },
  { id: "gaming-free-fire", title: "Free Fire Tournament Clips", owner: { name: "NaijaPlay", verified: true, hue: 300 }, category: "Gaming", daysLive: 28, platforms: ["tiktok", "youtube", "x"], rate: { kind: "fixed", perK: 2000 }, budget: 5_000_000, paid: 800_000, creators: 74, minViewsToPay: 1000, fastReview: false, thumb: ["#2a0b33", "#c026d3"] },
];

export const featured = campaigns.slice(0, 4);

export function getCampaign(id: string) {
  return campaigns.find((c) => c.id === id);
}

export type CampaignRow = { id: string; title: string; subtitle?: string; items: Campaign[]; ranked?: boolean };

/** Discover rows built from whatever campaign list is current (mock or database). */
export function buildRows<C extends Campaign>(list: C[]): (CampaignRow & { items: C[] })[] {
  return [
    {
      id: "beginner",
      title: "Beginner friendly",
      subtitle: "Paid before 1.5K views, fastest reviewers first",
      items: [...list]
        .filter((c) => c.minViewsToPay <= 1500)
        .sort((a, b) => a.minViewsToPay - b.minViewsToPay || Number(b.fastReview) - Number(a.fastReview)),
    },
    { id: "trending", title: "Trending this week", subtitle: "Most joins in the last 7 days", items: [...list].sort((a, b) => b.creators - a.creators) },
    { id: "new", title: "New campaigns", items: [...list].sort((a, b) => a.daysLive - b.daysLive) },
    { id: "music", title: "Afrobeats & music", items: list.filter((c) => c.category === "Music" || c.category === "Podcast") },
  ];
}

export const rows = buildRows(campaigns);

export const PLATFORM_NAME: Record<Platform, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube", x: "X", facebook: "Facebook" };

/** Mock brief until campaigns have real descriptions */
export function brief(c: Campaign & { brief?: string | null }) {
  if (c.brief) return c.brief;
  return `Clip ${c.owner.name}'s best moments into short, native videos for ${c.platforms.map((p) => PLATFORM_NAME[p]).join(", ")}. Keep the hook in the first two seconds, add captions, and tag the brand in the post.\nViews are counted from the day you submit; payouts land in naira once a clip passes review and crosses ${c.minViewsToPay.toLocaleString("en-NG")} views.`;
}

/** Mock top-performing clips (thumbnails are colour placeholders until real uploads exist) */
export type Clip = { id: string; campaignId: string; platform: Platform; views: number; progress: number };
export const topClips: Clip[] = [
  { id: "k1", campaignId: "afrobeats-summer-drop", platform: "tiktok", views: 48200, progress: 63 },
  { id: "k2", campaignId: "comedy-skits-weekly", platform: "instagram", views: 31700, progress: 22 },
  { id: "k3", campaignId: "super-eagles-highlights", platform: "youtube", views: 26400, progress: 71 },
  { id: "k4", campaignId: "nollywood-trailer-cuts", platform: "tiktok", views: 19800, progress: 37 },
  { id: "k5", campaignId: "street-food-tour", platform: "instagram", views: 15100, progress: 18 },
  { id: "k6", campaignId: "podcast-clips-honest-talk", platform: "youtube", views: 12900, progress: 54 },
  { id: "k7", campaignId: "gaming-free-fire", platform: "tiktok", views: 9600, progress: 76 },
  { id: "k8", campaignId: "fintech-app-ugc", platform: "x", views: 7400, progress: 41 },
];
