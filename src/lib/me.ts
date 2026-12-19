// Mock signed-in clipper until Supabase auth is wired up. Amounts in naira.
import { campaigns, type Platform } from "@/lib/campaigns";

export const me = {
  username: "clipper_ade",
  displayName: "Ade",
  email: "ade@example.com",
  lifetimeEarned: 184_500,
  balance: 42_300,
  views: 312_400,
  submissions: 27,
  approved: 21,
  setup: { account: true, socials: false, joined: true, submitted: false },
};

export const activeCampaigns = [
  { campaign: campaigns[0], paid: 96_000, pending: 18_500, submissions: 12 },
  { campaign: campaigns[3], paid: 41_200, pending: 7_800, submissions: 9 },
];

export type Metric = "views" | "likes" | "comments" | "shares";

/** 30 days of deterministic daily numbers, so server and client render the same chart. */
export function dailySeries(metric: Metric): number[] {
  const scale = { views: 14_000, likes: 1_100, comments: 90, shares: 160 }[metric];
  return Array.from({ length: 31 }, (_, i) => {
    const wave = Math.sin(i / 3.1) * 0.35 + Math.sin(i / 1.7 + 1) * 0.2;
    const ramp = i < 6 ? 0 : (i - 6) / 25;
    return Math.max(0, Math.round(scale * ramp * (0.8 + wave)));
  });
}

/** Campaigns the clipper has joined, newest first. */
export const joinedCampaigns = [
  { campaign: campaigns[0], joinedDaysAgo: 5 },
  { campaign: campaigns[3], joinedDaysAgo: 12 },
  { campaign: campaigns[5], joinedDaysAgo: 40 },
];

export type SubmissionStatus = "approved" | "pending" | "rejected" | "deleted";
export type Submission = {
  id: string;
  campaign: (typeof campaigns)[number];
  platform: Platform;
  caption: string;
  url?: string;
  daysAgo: number;
  views: number;
  earned: number; // naira
  status: SubmissionStatus;
  kind: "clip" | "retainer";
  note?: string;
  /** Appeal on a rejected clip, if the creator opened one */
  appeal?: { status: "open" | "upheld" | "denied"; resolution: string | null };
};

// Mock submissions until Supabase is wired up
export const submissions: Submission[] = [
  { id: "s1", campaign: campaigns[0], platform: "tiktok", caption: "That hook at 0:12 🔥 #afrobeats", daysAgo: 2, views: 48_200, earned: 72_300, status: "approved", kind: "clip" },
  { id: "s2", campaign: campaigns[3], platform: "youtube", caption: "When your landlord calls at 7am", daysAgo: 4, views: 12_900, earned: 12_900, status: "approved", kind: "clip" },
  { id: "s3", campaign: campaigns[0], platform: "instagram", caption: "Dance break remix cut", daysAgo: 1, views: 3_100, earned: 0, status: "pending", kind: "clip" },
  { id: "s4", campaign: campaigns[5], platform: "tiktok", caption: "\"Nobody tells you this about money\"", daysAgo: 0, views: 640, earned: 0, status: "pending", kind: "clip" },
  { id: "s5", campaign: campaigns[3], platform: "tiktok", caption: "Skit compilation part 3", daysAgo: 9, views: 900, earned: 0, status: "rejected", kind: "clip", note: "Watermark from another app visible" },
];

/** Payout pipeline: queued (still earning) → arriving (approved, in the hold period) → received (paid to bank) */
export type PayoutStage = "queued" | "arriving" | "received";
export type Payout = { id: string; stage: PayoutStage; campaign: (typeof campaigns)[number]; label: string; amount: number; daysAgo: number; eta?: string };
export const payouts: Payout[] = [
  { id: "p1", stage: "queued", campaign: campaigns[0], label: "Dance break remix cut · 3.1K views so far", amount: 4_650, daysAgo: 1 },
  { id: "p2", stage: "queued", campaign: campaigns[5], label: "Money talk clip · 640 views so far", amount: 0, daysAgo: 0 },
  { id: "p3", stage: "arriving", campaign: campaigns[3], label: "Landlord skit · approved", amount: 12_900, daysAgo: 4, eta: "Clears in 3 days" },
  { id: "p4", stage: "arriving", campaign: campaigns[0], label: "Hook at 0:12 · approved", amount: 29_400, daysAgo: 2, eta: "Clears in 5 days" },
  { id: "p5", stage: "received", campaign: campaigns[0], label: "Paid to GTBank ••4821", amount: 72_300, daysAgo: 12 },
  { id: "p6", stage: "received", campaign: campaigns[1], label: "Paid to GTBank ••4821", amount: 45_600, daysAgo: 26 },
  { id: "p7", stage: "received", campaign: campaigns[2], label: "Paid to GTBank ••4821", amount: 24_300, daysAgo: 64 },
];

/** UGC drafts: the brand checks the video before the creator posts it. */
export type DraftStatus = "in_review" | "changes" | "approved";
export type Draft = {
  id: string;
  campaign: (typeof campaigns)[number];
  file: string;
  version: number;
  status: DraftStatus;
  sentDaysAgo: number;
  feedback?: string;
};
export const drafts: Draft[] = [
  { id: "d1", campaign: campaigns.find((c) => c.format === "ugc") ?? campaigns[1], file: "unboxing_take3.mp4", version: 3, status: "changes", sentDaysAgo: 1, feedback: "Love the energy! Please show the app's home screen for 2 seconds and say the promo code out loud." },
  { id: "d2", campaign: campaigns.filter((c) => c.format === "ugc")[1] ?? campaigns[2], file: "suya_spot_review.mp4", version: 1, status: "in_review", sentDaysAgo: 0 },
  { id: "d3", campaign: campaigns.find((c) => c.format === "ugc") ?? campaigns[1], file: "day_in_my_life_v2.mov", version: 2, status: "approved", sentDaysAgo: 4, feedback: "Approved — post it as is. Remember the #ad tag." },
];

export type Withdrawal = { id: string; amount: number; fee: number; date: string; status: "processing" | "paid" | "failed"; ref: string };
export const withdrawals: Withdrawal[] = [
  { id: "w1", amount: 60_000, fee: 0, date: "12 Dec 2026", status: "paid", ref: "CW-PO-88213" },
  { id: "w2", amount: 4_000, fee: 50, date: "03 Dec 2026", status: "paid", ref: "CW-PO-87102" },
  { id: "w3", amount: 25_000, fee: 0, date: "21 Nov 2026", status: "failed", ref: "CW-PO-85540" },
  { id: "w4", amount: 53_200, fee: 0, date: "14 Nov 2026", status: "paid", ref: "CW-PO-84901" },
];
