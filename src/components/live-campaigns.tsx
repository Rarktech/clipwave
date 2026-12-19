import Link from "next/link";
import { CampaignCard } from "@/components/campaign-card";
import { ArrowRightIcon } from "@/components/icons";
import type { Campaign } from "@/lib/campaigns";
import { naira } from "@/lib/format";

/** "Live right now" on the creator page: two slow rows of campaign cards drifting in opposite directions. */
export function LiveCampaigns({ campaigns }: { campaigns: Campaign[] }) {
  const pot = campaigns.reduce((n, c) => n + Math.max(0, c.budget - c.paid), 0);
  const half = Math.ceil(campaigns.length / 2);
  const rows = campaigns.length > 5 ? [campaigns.slice(0, half), campaigns.slice(half)] : [campaigns];

  return (
    <section className="relative mt-24">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-end justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#009961]/10 px-3 py-1 text-xs font-semibold text-money ring-[0.5px] ring-[#009961]/25 ring-inset">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00b874] opacity-60 motion-reduce:animate-none" />
              <span className="relative size-1.5 rounded-full bg-[#00b874]" />
            </span>
            Paying right now
          </span>
          <h2 className="mt-4 text-[32px] leading-[1.05] font-bold tracking-[-0.03em] sm:text-[44px]">Live right now</h2>
          <p className="mt-2 max-w-[440px] text-page-text-muted">
            <span className="font-semibold text-money">{naira(pot)}</span> still in the pot across {campaigns.length} campaigns. New ones drop every week.
          </p>
        </div>
        <Link
          href="/discover"
          className="group inline-flex h-11 items-center gap-2 rounded-full bg-fg/[0.06] ps-5 pe-1.5 text-sm font-semibold text-page-text ring-[0.5px] ring-fg/10 transition-colors ring-inset hover:bg-fg/[0.1]"
        >
          See all campaigns
          <span className="grid size-8 place-items-center rounded-full bg-page-text text-page-bg transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRightIcon className="size-3.5" />
          </span>
        </Link>
      </div>

      {/* Extra vertical room so the lift and glow on hover are never cut off; fades only at the sides */}
      <div className="relative -mx-4 mt-6 flex flex-col gap-5 overflow-hidden py-8 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]">
        {rows.map((row, r) => (
          <div key={r} className="group/row flex">
            <div
              className={`flex w-max gap-5 pe-5 animate-[clips-marquee_80s_linear_infinite] group-hover/row:[animation-play-state:paused] motion-reduce:animate-none ${r % 2 ? "[animation-direction:reverse]" : ""}`}
            >
              {[...row, ...row, ...row, ...row].map((c, i) => (
                <CampaignCard key={`${c.id}-${i}`} c={c} hidden={i >= row.length} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
