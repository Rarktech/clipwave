import { campaigns, type Campaign, type Platform } from "@/lib/campaigns";

/** Campaign-owner (brand) side. Mock data until Supabase and Paystack are wired up. Names are invented. */

export const business = {
  name: "Lagos Sound Co.",
  hue: 280,
  verified: true,
  rcNumber: "RC 1849203",
  kyb: "verified" as "verified" | "pending" | "not_started",
  wallet: 1_250_000,
  team: [
    { name: "Tolu A.", email: "tolu@example.com", role: "Owner" },
    { name: "Chidi O.", email: "chidi@example.com", role: "Reviewer" },
    { name: "Amaka E.", email: "amaka@example.com", role: "Finance" },
  ],
};

export type CampaignStatus = "draft" | "in_review" | "live" | "paused" | "ended";
export type CampaignType = "clipping" | "ugc" | "music" | "logo";

export const CAMPAIGN_TYPES: { value: CampaignType; label: string; hint: string }[] = [
  { value: "clipping", label: "Clipping", hint: "Creators cut your long videos into shorts" },
  { value: "ugc", label: "UGC", hint: "Creators make original videos about your product" },
  { value: "music", label: "Music promo", hint: "Creators post with your sound" },
  { value: "logo", label: "Logo placement", hint: "Your logo or watermark on their clips" },
];

export const STATUS_LABEL: Record<CampaignStatus, string> = {
  draft: "Draft",
  in_review: "In review",
  live: "Live",
  paused: "Paused",
  ended: "Ended",
};

export type OwnedCampaign = Campaign & {
  status: CampaignStatus;
  type: CampaignType;
  startDate: string;
  endDate: string;
  /** Approved but not yet paid out */
  pending: number;
  views: number;
  maxPerCreator: number;
  maxPerPost: number;
  autoApprove: boolean;
  counts: { pending: number; approved: number; rejected: number };
  rules: { dos: string[]; donts: string[]; hashtag?: string; sound?: string };
  /** Daily views, oldest first, for the last 14 days */
  daily: number[];
};

const base = campaigns[0];
const owner = { name: business.name, verified: true, hue: business.hue };

export const ownedCampaigns: OwnedCampaign[] = [
  {
    ...base,
    status: "live",
    type: "music",
    startDate: "12 Dec 2026",
    endDate: "12 Jan 2027",
    pending: 1_420_000,
    views: 6_530_000,
    maxPerCreator: 250_000,
    maxPerPost: 120_000,
    autoApprove: false,
    counts: { pending: 38, approved: 611, rejected: 74 },
    rules: {
      dos: ["Use the official sound", "Hook in the first 2 seconds", "Add captions"],
      donts: ["No reposting other creators' clips", "No gambling or betting content"],
      hashtag: "#SummerDropNG",
      sound: "Gbedu (Sped up) — Lagos Sound Co.",
    },
    daily: [120, 180, 260, 340, 410, 380, 520, 610, 580, 690, 720, 810, 760, 920].map((k) => k * 1000),
  },
  {
    ...base,
    id: "amapiano-gbedu-push",
    title: "Amapiano Gbedu — dance challenge",
    owner,
    category: "Music",
    daysLive: 30,
    platforms: ["tiktok", "instagram"],
    rate: { kind: "fixed", perK: 1200 },
    budget: 8_000_000,
    paid: 3_100_000,
    creators: 188,
    minViewsToPay: 1500,
    fastReview: false,
    format: "ugc",
    thumb: ["#12233f", "#2563eb"],
    status: "paused",
    type: "music",
    startDate: "18 Nov 2026",
    endDate: "18 Jan 2027",
    pending: 240_000,
    views: 2_780_000,
    maxPerCreator: 150_000,
    maxPerPost: 60_000,
    autoApprove: true,
    counts: { pending: 4, approved: 203, rejected: 31 },
    rules: { dos: ["Do the full 8-count", "Tag @lagossoundco"], donts: ["No lip-sync over other songs"], hashtag: "#GbeduChallenge" },
    daily: [90, 110, 100, 130, 120, 140, 150, 160, 170, 80, 20, 0, 0, 0].map((k) => k * 1000),
  },
  {
    ...base,
    id: "album-launch-teasers",
    title: "Album launch — 15s teasers",
    owner,
    category: "Music",
    daysLive: 0,
    platforms: ["tiktok", "instagram", "youtube"],
    rate: { kind: "fixed", perK: 1800 },
    budget: 15_000_000,
    paid: 0,
    creators: 0,
    minViewsToPay: 1000,
    fastReview: true,
    format: "clipping",
    thumb: ["#3a1030", "#db2777"],
    status: "in_review",
    type: "clipping",
    startDate: "02 Jan 2027",
    endDate: "02 Feb 2027",
    pending: 0,
    views: 0,
    maxPerCreator: 300_000,
    maxPerPost: 150_000,
    autoApprove: false,
    counts: { pending: 0, approved: 0, rejected: 0 },
    rules: { dos: ["Use footage from the asset pack only"], donts: ["Don't leak full tracks"], hashtag: "#AlbumOutNow" },
    daily: Array(14).fill(0),
  },
  {
    ...base,
    id: "gospel-sunday-clips",
    title: "Gospel Sunday — choir highlights",
    owner,
    category: "Music",
    daysLive: 75,
    platforms: ["youtube", "facebook"],
    rate: { kind: "fixed", perK: 900 },
    budget: 3_000_000,
    paid: 2_870_000,
    creators: 96,
    minViewsToPay: 1000,
    fastReview: true,
    format: "clipping",
    thumb: ["#2b2410", "#ca8a04"],
    status: "ended",
    type: "clipping",
    startDate: "01 Sep 2026",
    endDate: "30 Nov 2026",
    pending: 0,
    views: 3_190_000,
    maxPerCreator: 100_000,
    maxPerPost: 40_000,
    autoApprove: true,
    counts: { pending: 0, approved: 322, rejected: 18 },
    rules: { dos: ["Credit the choir in the caption"], donts: [] },
    daily: Array(14).fill(0),
  },
  {
    ...base,
    id: "studio-session-bts",
    title: "Studio session — behind the scenes",
    owner,
    category: "Music",
    daysLive: 0,
    platforms: ["tiktok"],
    rate: { kind: "fixed", perK: 1000 },
    budget: 2_000_000,
    paid: 0,
    creators: 0,
    minViewsToPay: 1000,
    fastReview: false,
    format: "clipping",
    thumb: ["#1d1d1d", "#525252"],
    status: "draft",
    type: "clipping",
    startDate: "—",
    endDate: "—",
    pending: 0,
    views: 0,
    maxPerCreator: 80_000,
    maxPerPost: 30_000,
    autoApprove: false,
    counts: { pending: 0, approved: 0, rejected: 0 },
    rules: { dos: [], donts: [] },
    daily: Array(14).fill(0),
  },
];

export function getOwnedCampaign(id: string) {
  return ownedCampaigns.find((c) => c.id === id);
}

/** Effective cost per 1,000 views */
export const ecpm = (c: { paid: number; pending: number; views: number }) => (c.views ? ((c.paid + c.pending) / c.views) * 1000 : 0);

export type ReviewStatus = "pending" | "approved" | "rejected";
export type Check = { label: string; ok: boolean };
export type ReviewItem = {
  id: string;
  campaignId: string;
  creator: { handle: string; hue: number; followers: number; strikes: number };
  platform: Platform;
  caption: string;
  views: number;
  postedHoursAgo: number;
  status: ReviewStatus;
  checks: Check[];
  reason?: string;
};

const checks = (hashtag: boolean, sound: boolean, original = true, fresh = true): Check[] => [
  { label: "Hashtag", ok: hashtag },
  { label: "Official sound", ok: sound },
  { label: "Original upload", ok: original },
  { label: "Posted after joining", ok: fresh },
];

export const reviewQueue: ReviewItem[] = [
  { id: "r1", campaignId: "afrobeats-summer-drop", creator: { handle: "@dami.moves", hue: 210, followers: 48_200, strikes: 0 }, platform: "tiktok", caption: "Gbedu hook got me dancing in traffic 😭 #SummerDropNG", views: 84_300, postedHoursAgo: 5, status: "pending", checks: checks(true, true) },
  { id: "r2", campaignId: "afrobeats-summer-drop", creator: { handle: "@kemi_clips", hue: 330, followers: 12_900, strikes: 0 }, platform: "instagram", caption: "Summer drop in 15 seconds #SummerDropNG", views: 21_700, postedHoursAgo: 9, status: "pending", checks: checks(true, true) },
  { id: "r3", campaignId: "afrobeats-summer-drop", creator: { handle: "@lekki.edits", hue: 40, followers: 3_400, strikes: 1 }, platform: "tiktok", caption: "new song who dis", views: 6_100, postedHoursAgo: 14, status: "pending", checks: checks(false, true) },
  { id: "r4", campaignId: "afrobeats-summer-drop", creator: { handle: "@abuja.vibes", hue: 150, followers: 88_000, strikes: 0 }, platform: "youtube", caption: "Afrobeats Summer Drop — best part #SummerDropNG", views: 142_000, postedHoursAgo: 20, status: "pending", checks: checks(true, true) },
  { id: "r5", campaignId: "afrobeats-summer-drop", creator: { handle: "@repostking", hue: 0, followers: 920, strikes: 2 }, platform: "tiktok", caption: "#SummerDropNG #fyp", views: 1_200, postedHoursAgo: 26, status: "pending", checks: checks(true, false, false) },
  { id: "r6", campaignId: "amapiano-gbedu-push", creator: { handle: "@ph.dancecrew", hue: 260, followers: 31_000, strikes: 0 }, platform: "tiktok", caption: "Gbedu challenge with the crew #GbeduChallenge", views: 39_800, postedHoursAgo: 30, status: "pending", checks: checks(true, true) },
  { id: "r7", campaignId: "afrobeats-summer-drop", creator: { handle: "@ibadan.clips", hue: 95, followers: 15_400, strikes: 0 }, platform: "instagram", caption: "Hook on repeat #SummerDropNG", views: 18_900, postedHoursAgo: 40, status: "approved", checks: checks(true, true) },
  { id: "r8", campaignId: "afrobeats-summer-drop", creator: { handle: "@oldvids", hue: 15, followers: 2_100, strikes: 1 }, platform: "tiktok", caption: "throwback", views: 3_300, postedHoursAgo: 52, status: "rejected", checks: checks(false, false, true, false), reason: "Posted before joining the campaign" },
];

export const REJECT_REASONS = [
  "Missing required hashtag",
  "Didn't use the official sound",
  "Reposted someone else's clip",
  "Posted before joining the campaign",
  "Low quality or off-brief",
  "Breaks content rules",
];

export type WalletTx = { id: string; kind: "fund" | "hold" | "refund" | "payout"; label: string; amount: number; date: string; method?: string };
export const walletTx: WalletTx[] = [
  { id: "w1", kind: "fund", label: "Wallet top-up", method: "Bank transfer", amount: 5_000_000, date: "16 Dec 2026" },
  { id: "w2", kind: "hold", label: "Budget top-up · Afrobeats Summer Drop", amount: -5_000_000, date: "16 Dec 2026" },
  { id: "w3", kind: "refund", label: "Unspent budget · Gospel Sunday", amount: 130_000, date: "01 Dec 2026" },
  { id: "w4", kind: "fund", label: "Wallet top-up", method: "Card ••4417", amount: 1_120_000, date: "28 Nov 2026" },
  { id: "w5", kind: "hold", label: "Campaign budget · Amapiano Gbedu", amount: -8_000_000, date: "18 Nov 2026" },
  { id: "w6", kind: "fund", label: "Wallet top-up", method: "USSD *737#", amount: 8_000_000, date: "18 Nov 2026" },
];

/** Mock virtual account for bank-transfer funding (issued by the payment provider in production) */
export const virtualAccount = { bank: "Wema Bank", number: "7812 449 031", name: "Clipwave / Lagos Sound Co." };

/** Top creators across a campaign, for the campaign dashboard */
export const topCreators = [
  { handle: "@abuja.vibes", hue: 150, views: 612_000, earned: 918_000, posts: 6 },
  { handle: "@dami.moves", hue: 210, views: 488_000, earned: 732_000, posts: 9 },
  { handle: "@kemi_clips", hue: 330, views: 301_500, earned: 452_250, posts: 4 },
  { handle: "@ibadan.clips", hue: 95, views: 244_000, earned: 366_000, posts: 7 },
  { handle: "@ph.dancecrew", hue: 260, views: 198_700, earned: 298_050, posts: 3 },
];
