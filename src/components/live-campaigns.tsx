import Link from "next/link";
import { OwnerAvatar, rateText, thumbBg } from "@/components/campaign-card";
import { ArrowRightIcon, PeopleIcon, PlatformIcon, VerifiedIcon } from "@/components/icons";
import { PLATFORM_NAME, type Campaign } from "@/lib/campaigns";
import { naira, views } from "@/lib/format";

// Same fill as the campaign page's budget bar
const FILL = {
  background: "linear-gradient(#00b874 0%, #009961 100%)",
  boxShadow: "0 4px 4px rgba(0,0,0,0.04), 0 1.5px 2.5px rgba(0,0,0,0.07), inset 0 0 0 1px rgba(255,255,255,0.3)",
};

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
                <LiveCard key={`${c.id}-${i}`} c={c} hidden={i >= row.length} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function LiveCard({ c, hidden }: { c: Campaign; hidden: boolean }) {
  const pct = Math.min(100, (c.paid / c.budget) * 100);
  const left = Math.max(0, c.budget - c.paid);
  const h = c.owner.hue;
  return (
    <Link
      href={`/campaigns/${c.id}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `${c.title} by ${c.owner.name}`}
      className="group relative block w-[300px] shrink-0 rounded-[24px] p-px transition-[translate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:hover:translate-y-0 max-sm:w-[264px]"
      style={{ background: `linear-gradient(165deg, hsl(${h} 80% 60% / 0.45), rgba(127,127,127,0.14) 38%, rgba(127,127,127,0.08) 70%, rgba(0,153,97,0.3))` }}
    >
      {/* Soft glow in the brand's own colour, only under this card */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-10 -bottom-2 -z-10 rounded-[28px] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `hsl(${h} 85% 55% / 0.35)` }}
      />
      <div className="relative h-full overflow-hidden rounded-[23px] bg-card-bg shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="relative m-1.5 h-[132px] overflow-hidden rounded-[18px]">
          <span aria-hidden className="absolute inset-0 transition-[scale] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.06]" style={{ background: thumbBg(c) }} />
          <span aria-hidden className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:linear-gradient(160deg,#000,transparent_65%)]" />
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(0,0,0,0.45))]" />
          <span className="absolute start-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[#34d399]" />
            {c.daysLive <= 7 ? "New" : "Live"} · {c.category}
          </span>
          <span className="absolute end-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1.5 text-white backdrop-blur-md">
            {c.platforms.map((p) => <PlatformIcon key={p} platform={p} className="size-3.5" aria-label={PLATFORM_NAME[p]} />)}
          </span>
          <span className="absolute start-3 bottom-2.5 text-[11px] font-medium text-white/85">Paid from {views(c.minViewsToPay)} views</span>
        </div>

        <div className="flex flex-col gap-3 px-4 pt-2 pb-4">
          <div className="flex min-w-0 items-center gap-1.5">
            <OwnerAvatar c={c} />
            <span className="truncate text-xs font-medium text-page-text-muted">{c.owner.name}</span>
            {c.owner.verified && <VerifiedIcon className="size-3.5 shrink-0" />}
          </div>
          <p className="line-clamp-2 min-h-[44px] text-[16px] leading-[22px] font-semibold tracking-display text-page-text">{c.title}</p>

          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#009961]/10 px-2.5 py-1 text-[13px] font-bold text-money ring-[0.5px] ring-[#009961]/20 ring-inset">
              {rateText(c.rate)} <span className="font-medium opacity-75">/ 1K views</span>
            </span>
            <span className="flex items-center gap-1 text-xs font-medium text-page-text-muted">
              <PeopleIcon className="size-3.5" />
              {c.creators.toLocaleString("en-NG")}
            </span>
          </div>

          <div>
            <div className="relative h-2 w-full rounded-full bg-fg/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.1)]">
              <div className="absolute inset-y-0 start-0 rounded-full" style={{ ...FILL, width: `${pct}%`, minWidth: 8 }} />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-page-text-muted"><span className="font-semibold text-money">{naira(left)}</span> left</span>
              <span className="text-page-text-muted tabular-nums">{naira(c.paid)} / {naira(c.budget)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
