"use client";

import Link from "next/link";
import { useState } from "react";
import { JoinedCampaignCard } from "@/components/campaign-card";
import { SearchIcon } from "@/components/icons";
import type { Campaign } from "@/lib/campaigns";

export function YourCampaigns({ joinedCampaigns }: { joinedCampaigns: { campaign: Campaign; joinedDaysAgo: number }[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const list = joinedCampaigns.filter(({ campaign: c }) => !needle || `${c.title} ${c.owner.name}`.toLowerCase().includes(needle));

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-5 sm:px-5">
      <div className="sticky top-14 z-20 -mx-4 bg-page-bg px-4 py-3 sm:-mx-5 sm:px-5">
        <label className="group flex h-10 w-full items-center gap-1.5 rounded-[14px] bg-fg/[0.06] ps-3 pe-3.5 transition-colors focus-within:bg-fg/[0.09] hover:bg-fg/[0.09] sm:max-w-[300px]">
          <SearchIcon className="size-3 shrink-0 text-page-text-muted group-focus-within:text-page-text" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search your campaigns"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-page-text tracking-display outline-none placeholder:text-page-text-muted/70 pointer-coarse:text-base"
          />
        </label>
      </div>

      {list.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[768px]:grid-cols-1 min-[880px]:grid-cols-2 min-[1180px]:grid-cols-3">
          {list.map(({ campaign, joinedDaysAgo }) => (
            <div key={campaign.id} className="min-w-0">
              <JoinedCampaignCard c={campaign} joinedDaysAgo={joinedDaysAgo} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-fg/[0.03] px-6 py-14 text-center">
          <p className="text-[15px] font-medium text-page-text">{needle ? "No campaigns match that search" : "You haven’t joined a campaign yet"}</p>
          <p className="text-sm text-page-text-muted">{needle ? "Try a brand name or a word from the title." : "Find one that fits your page and start earning per 1K views."}</p>
          {!needle && (
            <Link href="/discover" className="mt-1 flex h-9 items-center rounded-full bg-inverse px-4 text-[13px] font-medium text-inverse-text">
              Discover campaigns
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
