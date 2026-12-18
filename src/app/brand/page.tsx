import Link from "next/link";
import { thumbBg } from "@/components/campaign-card";
import { BudgetBar, Card, CreatorAvatar, PageTitle, StatusPill } from "@/components/brand-ui";
import { btn } from "@/components/brand-styles";
import { ChartIcon, EyeIcon, InboxIcon, PlusIcon, WalletIcon } from "@/components/icons";
import { StatTile } from "@/components/stat-tile";
import { naira, nairaFull, views } from "@/lib/format";
import { business, ecpm, getOwnedCampaign, ownedCampaigns, reviewQueue } from "@/lib/owner";

export const metadata = { title: "Brand overview" };

export default function BrandOverview() {
  const running = ownedCampaigns.filter((c) => c.status === "live" || c.status === "paused" || c.status === "in_review");
  const spend = ownedCampaigns.reduce((t, c) => t + c.paid + c.pending, 0);
  const totalViews = ownedCampaigns.reduce((t, c) => t + c.views, 0);
  const held = running.reduce((t, c) => t + Math.max(0, c.budget - c.paid - c.pending), 0);
  const pending = reviewQueue.filter((r) => r.status === "pending");

  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-5">
      <PageTitle
        title={business.name}
        subtitle="Your campaigns, spend and the clips waiting on you."
        action={<Link href="/brand/campaigns/new" className={btn.primary}><PlusIcon className="size-4" />New campaign</Link>}
      />

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <StatTile t="accent" icon={<WalletIcon className="size-5" />} value={naira(spend)} label="Total spend" />
        <StatTile t="blue" icon={<EyeIcon className="size-5" />} value={views(totalViews)} label="Views delivered" />
        <StatTile t="teal" icon={<ChartIcon className="size-5" />} value={nairaFull(ecpm({ paid: spend, pending: 0, views: totalViews }))} label="Cost per 1K views" />
        <StatTile icon={<InboxIcon className="size-5" />} value={String(pending.length)} label="Clips to review" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="flex flex-col gap-1 p-2">
          <div className="flex items-center justify-between px-2 pt-1 pb-2">
            <h3 className="text-[15px] font-semibold text-page-text tracking-display">Running campaigns</h3>
            <Link href="/brand/campaigns" className="text-[13px] font-medium text-page-text-muted hover:text-page-text">See all</Link>
          </div>
          {running.map((c) => (
            <Link key={c.id} href={`/brand/campaigns/${c.id}`} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-fg/[0.03]">
              <span className="size-12 shrink-0 rounded-xl" style={{ background: thumbBg(c) }} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-page-text tracking-display">{c.title}</span>
                  <StatusPill status={c.status} />
                </div>
                <BudgetBar paid={c.paid} pending={c.pending} budget={c.budget} compact />
                <span className="text-xs text-page-text-muted">
                  {naira(c.paid + c.pending)} of {naira(c.budget)} · {views(c.views)} views · {c.counts.pending} to review
                </span>
              </div>
            </Link>
          ))}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <span className="text-[13px] text-page-text-muted">Wallet balance</span>
            <span className="text-[28px] font-semibold leading-none text-page-text tracking-display">{nairaFull(business.wallet)}</span>
            <span className="text-xs text-page-text-muted">{naira(held)} more is held for running campaigns.</span>
            <Link href="/brand/wallet" className={btn.inverse}>Add funds</Link>
          </Card>

          <Card className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-page-text tracking-display">Needs review</h3>
              <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent-700 dark:text-accent-400">{pending.length}</span>
            </div>
            {pending.slice(0, 3).map((r) => (
              <div key={r.id} className="flex items-center gap-2.5 py-1">
                <CreatorAvatar hue={r.creator.hue} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] font-medium text-page-text">{r.creator.handle}</span>
                  <span className="truncate text-xs text-page-text-muted">{getOwnedCampaign(r.campaignId)?.title}</span>
                </div>
                <span className="text-xs font-medium text-page-text-muted">{views(r.views)}</span>
              </div>
            ))}
            <Link href="/brand/review" className={`${btn.secondary} mt-1`}>Open review queue</Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
