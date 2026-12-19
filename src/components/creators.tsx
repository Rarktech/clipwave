"use client";

import { useState } from "react";
import type { Campaign, Rate } from "@/lib/campaigns";
import { nairaFull, views as fmtViews } from "@/lib/format";
import { OwnerAvatar, rateText, thumbBg } from "@/components/campaign-card";

/** Rate per 1K views used for an estimate: the middle of a range, or the Nigeria rate */
function perK(r: Rate) {
  if (r.kind === "fixed") return r.perK;
  if (r.kind === "range") return (r.minPerK + r.maxPerK) / 2;
  return r.nigeriaPerK;
}

// Slider runs on a log scale so 1K to 2M views are all reachable
const MIN_V = 1_000;
const MAX_V = 2_000_000;
const toViews = (t: number) => Math.round(MIN_V * Math.pow(MAX_V / MIN_V, t) / 100) * 100;
const toT = (v: number) => Math.log(v / MIN_V) / Math.log(MAX_V / MIN_V);

export function EarningsCalculator({ campaigns: featured }: { campaigns: Campaign[] }) {
  const [pick, setPick] = useState<Campaign>(featured[0]);
  const [v, setV] = useState(120_000);
  const rate = perK(pick.rate);
  const earned = Math.round((v / 1000) * rate);

  return (
    <div className="relative mx-auto w-full max-w-[640px] overflow-hidden rounded-[28px] border-[0.5px] border-fg/10 bg-card-bg p-5 text-left sm:p-8">
      <div aria-hidden className="bg-accent-gradient pointer-events-none absolute -top-24 -right-24 size-56 rounded-full opacity-30 blur-[70px]" />
      <p className="relative text-sm font-medium text-page-text-muted">Pick a live campaign</p>
      <div className="scrollbar-hide relative -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8">
        {featured.map((c) => (
          <button
            key={c.id}
            onClick={() => setPick(c)}
            className={`flex h-11 shrink-0 items-center gap-2 rounded-full border-[0.5px] pr-4 pl-1.5 text-sm font-medium transition-colors ${pick.id === c.id ? "border-accent bg-accent/15 text-page-text" : "border-fg/10 text-page-text-muted hover:bg-fg/[0.05]"}`}
          >
            <OwnerAvatar c={c} />
            {c.owner.name}
          </button>
        ))}
      </div>

      <div className="relative mt-5 flex items-center gap-3 rounded-2xl bg-fg/[0.04] p-3">
        <span className="h-12 w-9 shrink-0 rounded-lg" style={{ background: thumbBg(pick) }} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{pick.title}</p>
          <p className="text-xs text-page-text-muted">{rateText(pick.rate)} per 1K views</p>
        </div>
      </div>

      <div className="relative mt-6">
        <div className="flex items-baseline justify-between">
          <label htmlFor="views" className="text-sm font-medium text-page-text-muted">If your clip gets</label>
          <span className="text-lg font-semibold tabular-nums">{fmtViews(v)} views</span>
        </div>
        <input
          id="views"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={toT(v)}
          onChange={(e) => setV(toViews(Number(e.target.value)))}
          className="mt-3 w-full accent-[#A855F7]"
        />
        <div className="flex justify-between text-xs text-page-text-muted"><span>1K</span><span>2M</span></div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-end justify-between gap-3 border-t-[0.5px] border-fg/10 pt-5">
        <div>
          <p className="text-sm text-page-text-muted">You could earn</p>
          <p className="mt-1 text-[40px] leading-none font-bold tracking-display text-money tabular-nums sm:text-[52px]">{nairaFull(earned)}</p>
        </div>
        <p className="max-w-[220px] text-xs leading-relaxed text-page-text-muted">Estimate only. Each campaign caps what one clip can earn, and only approved views count.</p>
      </div>
    </div>
  );
}
