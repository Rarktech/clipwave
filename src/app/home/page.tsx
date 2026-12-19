import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { OwnerAvatar, thumbBg } from "@/components/campaign-card";
import { Greeting } from "@/components/greeting";
import {
  ArrowRightIcon, CheckCircleIcon, DotsIcon, EyeIcon, FilmIcon, LinkIcon, MegaphoneIcon, UploadIcon, WalletIcon,
} from "@/components/icons";
import { StatTile } from "@/components/stat-tile";
import { naira, views } from "@/lib/format";
import { getMe } from "@/lib/me-server";
import { nameOf } from "@/lib/me-types";
import { serverClient } from "@/lib/supabase/server";
import { getCampaigns, type DbCampaign } from "@/lib/data";

export const metadata: Metadata = { title: "Home" };

type HomeData = {
  earned: number;
  balance: number;
  views: number;
  submissions: number;
  socials: number;
  joined: number;
  campaigns: { slug: string; paid: number; pending: number; submissions: number }[];
};

export default function HomePage() {
  return (
    <Suspense fallback={<div className="mx-4 mt-6 h-[480px] animate-[skel_1.6s_ease-in-out_infinite] rounded-2xl bg-fg/[0.04] sm:mx-5" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [me, sb, all] = await Promise.all([getMe(), serverClient(), getCampaigns()]);
  const { data } = await sb.rpc("my_home");
  const home = (data ?? { earned: 0, balance: 0, views: 0, submissions: 0, socials: 0, joined: 0, campaigns: [] }) as HomeData;
  const bySlug = new Map<string, DbCampaign>(all.map((c) => [c.id, c]));
  const activeCampaigns = home.campaigns.flatMap((x) => {
    const campaign = bySlug.get(x.slug);
    return campaign ? [{ campaign, paid: x.paid, pending: x.pending, submissions: x.submissions }] : [];
  });
  const steps = [
    { done: true, title: "Create your account", sub: "You're all set!" },
    { done: home.socials > 0, title: "Connect your social accounts", sub: "Link your TikTok, Instagram, YouTube or X.", icon: <LinkIcon className="size-5" />, cta: "Connect accounts", href: "/settings" },
    { done: home.joined > 0, title: "Join your first campaign", sub: "Browse and apply to brand campaigns.", icon: <MegaphoneIcon className="size-5" />, href: "/discover", cta: "Browse" },
    { done: home.submissions > 0, title: "Submit your first video", sub: "Upload content and start earning.", icon: <UploadIcon className="size-5" />, cta: "Submit content", href: "/campaigns" },
  ];

  const allDone = steps.every((s) => s.done);
  return (
    <div className="flex flex-col gap-4 px-4 pt-6 pb-8 tracking-display sm:px-5">
      <div className="flex flex-col gap-1">
        <Greeting name={nameOf(me)} />
        <p className="text-[13.5px] text-page-text-muted">Pick up where you left off.</p>
      </div>

      {!allDone && (
        <div className="surface flex flex-col gap-3 rounded-2xl p-4">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-page-text">Finish setting up</span>
            <span className="text-xs leading-[150%] text-page-text-muted">A few steps to get your first naira payout moving.</span>
          </div>
          <ol className="flex flex-col">
            {steps.map((s) => (
              <li key={s.title} className="flex items-center gap-3 py-4 pe-4">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${s.done ? "badge-accent" : "bg-fg/[0.06] text-page-text-muted"}`}>
                  {s.done ? <CheckCircleIcon className="size-5 text-white" /> : s.icon}
                </span>
                <div className={`flex min-w-0 flex-1 flex-col gap-0.5 ${s.done ? "opacity-55" : ""}`}>
                  <span className="text-sm font-medium leading-5 text-page-text">{s.title}</span>
                  <span className="text-[13px] leading-[18px] text-page-text-muted">{s.sub}</span>
                </div>
                {!s.done && s.href && (
                  <Link
                    href={s.href}
                    aria-label={s.cta}
                    className="flex shrink-0 items-center justify-center rounded-full bg-fg/[0.06] p-2 transition-colors hover:bg-fg/10 active:scale-[0.98] sm:px-4 sm:py-2"
                  >
                    <ArrowRightIcon className="size-3 text-page-text sm:hidden" />
                    <span className="hidden text-[13px] font-medium text-page-text sm:inline">{s.cta}</span>
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}

      <section className="@container flex flex-col gap-4 rounded-2xl bg-fg/[0.02] p-4">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-page-text">Lifetime earned</span>
          <div className="flex items-center gap-4">
            <span className="flex-1 text-[32px] font-medium leading-none text-page-text">{naira(home.earned)}</span>
            <Link href="/finance" className="badge-accent flex h-8 items-center rounded-full px-3 text-sm font-medium text-white transition-transform active:scale-[0.98]">
              Withdraw
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 @[640px]:grid-cols-4">
          <StatTile icon={<WalletIcon className="size-5" />} value={naira(home.balance)} label="Balance" t="money" />
          <StatTile icon={<EyeIcon className="size-5" />} value={views(home.views)} label="Views" t="accent" />
          <StatTile icon={<MegaphoneIcon className="size-5" />} value={String(activeCampaigns.length)} label="Campaigns" t="blue" />
          <StatTile icon={<FilmIcon className="size-5" />} value={String(home.submissions)} label="Submissions" t="teal" />
        </div>
      </section>

      <section className="surface flex flex-col gap-4 rounded-2xl p-4">
        <h2 className="text-sm font-medium text-page-text">Active campaigns</h2>
        {activeCampaigns.length === 0 && (
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-fg/[0.02] p-4">
            <p className="text-[13px] text-page-text-muted">You haven&apos;t joined a campaign yet. Pick one, post a clip, and earn for every 1,000 views.</p>
            <Link href="/discover" className="badge-accent flex h-8 items-center rounded-full px-3 text-sm font-medium text-white">Browse campaigns</Link>
          </div>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {activeCampaigns.map(({ campaign: c, paid, pending, submissions }) => (
            <article key={c.id} className="surface overflow-clip rounded-[24px] transition-colors hover:bg-fg/[0.02] lg:flex lg:min-h-[102px] lg:items-center lg:rounded-2xl">
              <Link href={`/campaigns/${c.id}`} className="flex min-w-0 flex-col gap-3 lg:flex-1 lg:flex-row lg:items-center lg:gap-4 lg:self-stretch">
                <div className="p-[3px] lg:self-stretch lg:pe-0">
                  <div className="aspect-video w-full rounded-2xl border border-fg/10 lg:h-full lg:w-[171px] lg:rounded-xl" style={{ background: thumbBg(c) }} />
                </div>
                <div className="flex min-w-0 flex-col gap-3 overflow-hidden px-[15px] lg:flex-1 lg:px-0 lg:py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="scale-80"><OwnerAvatar c={c} /></span>
                    <span className="text-xs font-medium leading-tight text-page-text">{c.owner.name}</span>
                  </div>
                  <h3 className="truncate text-sm font-medium leading-tight text-page-text">{c.title}</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-fg/[0.03] bg-fg/[0.03] px-2 text-xs font-medium text-accent-400">
                      <EyeIcon className="size-3" />Per 1K views
                    </span>
                    <div className="flex flex-1 flex-wrap items-center gap-1.5 text-xs leading-tight">
                      <span className="flex gap-1 whitespace-nowrap"><span className="text-page-text-muted">Paid</span><span className="font-medium text-money">{naira(paid)}</span></span>
                      <span aria-hidden className="font-medium text-fg/20">·</span>
                      <span className="flex gap-1 whitespace-nowrap"><span className="text-page-text-muted">Pending</span><span className="font-medium text-page-text">{naira(pending)}</span></span>
                      <span aria-hidden className="font-medium text-fg/20">·</span>
                      <span className="flex gap-1 whitespace-nowrap"><span className="text-page-text-muted">Submissions</span><span className="font-medium text-page-text">{submissions}</span></span>
                    </div>
                  </div>
                </div>
              </Link>
              <div className="flex items-center gap-1 px-[15px] pt-4 pb-[15px] lg:p-0 lg:pe-4">
                <Link href={`/campaigns/${c.id}`} className="flex h-8 flex-1 items-center justify-center rounded-full bg-fg/[0.03] px-3 text-xs font-medium text-page-text transition-colors hover:bg-fg/[0.06] lg:w-16 lg:flex-none">
                  Submit
                </Link>
                <button aria-label={`More actions for ${c.title}`} className="flex size-8 shrink-0 items-center justify-center rounded-full text-page-text-muted transition-colors hover:bg-fg/[0.06] hover:text-page-text">
                  <DotsIcon className="size-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
