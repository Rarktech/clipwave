"use client";

import Link from "next/link";
import { useState } from "react";
import { rateText, thumbBg } from "@/components/campaign-card";
import { BudgetBar, PageTitle, StatusPill, btn } from "@/components/brand-ui";
import { PlatformIcon, PlusIcon } from "@/components/icons";
import { Segments } from "@/components/segments";
import { naira, nairaFull, views } from "@/lib/format";
import { ecpm, ownedCampaigns, type CampaignStatus } from "@/lib/owner";

type Filter = "all" | CampaignStatus;

export function BrandCampaigns() {
  const [filter, setFilter] = useState<Filter>("all");
  const count = (s: CampaignStatus) => ownedCampaigns.filter((c) => c.status === s).length;
  const list = ownedCampaigns.filter((c) => filter === "all" || c.status === filter);

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <PageTitle
        title="Campaigns"
        subtitle="Budgets, spend and review load for everything you've launched."
        action={<Link href="/brand/campaigns/new" className={btn.primary}><PlusIcon className="size-4" />New campaign</Link>}
      />

      <div className="scrollbar-hide -mx-4 overflow-x-auto px-4">
        <Segments
          label="Filter campaigns by status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: ownedCampaigns.length },
            { value: "live", label: "Live", count: count("live") },
            { value: "paused", label: "Paused", count: count("paused") },
            { value: "in_review", label: "In review", count: count("in_review") },
            { value: "draft", label: "Drafts", count: count("draft") },
            { value: "ended", label: "Ended", count: count("ended") },
          ]}
        />
      </div>

      <ul className="flex flex-col gap-2">
        {list.map((c) => (
          <li key={c.id}>
            <Link
              href={c.status === "draft" ? "/brand/campaigns/new" : `/brand/campaigns/${c.id}`}
              className="flex flex-col gap-4 rounded-2xl bg-card-bg p-3 shadow-[0_0_0_1px_var(--border)] transition-colors hover:bg-fg/[0.02] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="size-14 shrink-0 rounded-xl" style={{ background: thumbBg(c) }} />
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-[15px] font-semibold text-page-text tracking-display">{c.title}</span>
                    <StatusPill status={c.status} />
                  </div>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-page-text-muted">
                    <span className="font-semibold text-money">{rateText(c.rate)}/1K</span>
                    <span aria-hidden>·</span>
                    <span className="flex items-center gap-1">{c.platforms.map((p) => <PlatformIcon key={p} platform={p} className="size-3" />)}</span>
                    <span aria-hidden>·</span>
                    <span>{c.startDate === "—" ? "Not scheduled" : `${c.startDate} – ${c.endDate}`}</span>
                  </span>
                </div>
              </div>

              <div className="flex w-full flex-col gap-1.5 sm:w-[170px] sm:shrink-0">
                <BudgetBar paid={c.paid} pending={c.pending} budget={c.budget} compact />
                <span className="text-xs text-page-text-muted">
                  <span className="font-medium text-page-text">{naira(c.paid + c.pending)}</span> of {naira(c.budget)} spent
                </span>
              </div>

              <dl className="grid grid-cols-3 gap-3 text-xs sm:w-[200px] sm:shrink-0">
                <div><dt className="text-page-text-muted">Views</dt><dd className="font-medium text-page-text">{views(c.views)}</dd></div>
                <div><dt className="text-page-text-muted">Eff. CPM</dt><dd className="font-medium text-page-text">{c.views ? nairaFull(ecpm(c)) : "—"}</dd></div>
                <div><dt className="text-page-text-muted">To review</dt><dd className="font-medium text-page-text">{c.counts.pending}</dd></div>
              </dl>
            </Link>
          </li>
        ))}
        {list.length === 0 && <li className="rounded-2xl bg-fg/[0.03] p-10 text-center text-sm text-page-text-muted">No campaigns here yet.</li>}
      </ul>
    </div>
  );
}
