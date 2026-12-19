import Link from "next/link";
import { PLATFORM_NAME, type Campaign, type Platform, type Rate } from "@/lib/campaigns";
import { naira, views } from "@/lib/format";
import { BoltIcon, CheckCircleIcon, GlobeIcon, PeopleIcon, PlatformIcon, VerifiedIcon } from "@/components/icons";

export function ageLabel(days: number) {
  if (days >= 30) return `${Math.floor(days / 30)}mo`;
  if (days >= 7) return `${Math.floor(days / 7)}w`;
  return `${Math.max(1, days)}d`;
}

export function rateText(r: Rate) {
  if (r.kind === "fixed") return naira(r.perK);
  if (r.kind === "range") return `${naira(r.minPerK)}–${naira(r.maxPerK)}`;
  return `Up to ${naira(Math.max(r.nigeriaPerK, r.restPerK))}`;
}

export function thumbBg(c: Campaign) {
  return `linear-gradient(135deg, ${c.thumb[0]} 0%, ${c.thumb[1]} 100%)`;
}

export function OwnerAvatar({ c, ring }: { c: Campaign; ring?: boolean }) {
  const h = c.owner.hue;
  return (
    <span
      aria-hidden
      className={`relative size-5 shrink-0 rounded-[5px] ${ring ? "shadow-[0_0_0_1px_rgba(255,255,255,0.4)]" : ""}`}
      style={{ background: `radial-gradient(60% 60% at 30% 30%, hsl(${h} 90% 65%), transparent), radial-gradient(70% 70% at 70% 80%, hsl(${(h + 60) % 360} 85% 55%), transparent), hsl(${(h + 30) % 360} 70% 45%)` }}
    >
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.15)]" />
    </span>
  );
}

export function OwnerRow({ c, light }: { c: Campaign; light?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-1">
      <OwnerAvatar c={c} ring={light} />
      <span className={`truncate text-xs font-medium leading-[1.2] ${light ? "text-white" : "text-page-text"}`}>{c.owner.name}</span>
      {c.owner.verified && <VerifiedIcon className="size-3.5 shrink-0" />}
      {!light && (
        <>
          <span className="shrink-0 text-xs font-medium leading-[1.2] text-page-text/40">·</span>
          <span className="shrink-0 text-xs font-medium leading-[1.2] text-page-text/40">{ageLabel(c.daysLive)}</span>
        </>
      )}
    </span>
  );
}

export function PlatformStack({ platforms }: { platforms: Platform[] }) {
  return (
    <span className="flex shrink-0 items-center">
      {platforms.slice(0, 5).map((p, i, arr) => (
        <span
          key={p}
          style={{ zIndex: i, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.1)" }}
          className={`flex size-7 items-center justify-center rounded-full border-2 border-card-bg bg-thumb-bg text-page-text ${i < arr.length - 1 ? "-me-1" : ""}`}
        >
          <PlatformIcon platform={p} className="size-3.5" aria-label={p} />
        </span>
      ))}
    </span>
  );
}

export function RatePill({ rate }: { rate: Rate }) {
  return (
    <span className="flex items-center rounded-full border-2 border-card-bg">
      <span className="rate-pill flex h-6 items-center rounded-full bg-[#191919] px-2 py-[3px]">
        <span className="flex items-center gap-1 whitespace-nowrap text-xs font-semibold leading-[1.2] text-money" dir="ltr">
          {rate.kind === "by_country" && <GlobeIcon className="size-3" />}
          {rateText(rate)}
          <span className="text-[var(--money-muted)] -ms-1">/1K</span>
        </span>
      </span>
    </span>
  );
}

export function ProgressTrack({ pct, height = 4 }: { pct: number; height?: number }) {
  return (
    <div className="flex w-full flex-col justify-center overflow-clip rounded-[13px] bg-track-bg p-px">
      <div className="bg-accent-gradient rounded-[10px]" style={{ width: `${Math.max(0.5, Math.min(100, pct))}%`, height }} />
    </div>
  );
}

// Same fill as the campaign page's budget bar
const FILL = {
  background: "linear-gradient(#00b874 0%, #009961 100%)",
  boxShadow: "0 4px 4px rgba(0,0,0,0.04), 0 1.5px 2.5px rgba(0,0,0,0.07), inset 0 0 0 1px rgba(255,255,255,0.3)",
};

/** Campaign card used on Discover, the creator page, brand pages and the builder preview. `hidden` marks marquee copies. */
export function CampaignCard({ c, hidden = false }: { c: Campaign; hidden?: boolean }) {
  const pct = c.budget > 0 ? Math.min(100, (c.paid / c.budget) * 100) : 0;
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
          {c.fastReview ? (
            <span className="badge-accent absolute start-2.5 top-2.5 inline-flex items-center gap-1 rounded-full py-1 ps-2 pe-2.5 text-[11px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(124,58,237,0.7)]">
              <BoltIcon className="size-3" />
              Fast review
            </span>
          ) : (
            <span className="absolute start-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#34d399]" />
              {c.daysLive <= 7 ? "New" : "Live"} · {c.category}
            </span>
          )}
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

/** Top 10 tile: thumbnail only, with a large rank numeral. */
export function RankedTile({ c, rank }: { c: Campaign; rank: number }) {
  return (
    <Link href={`/campaigns/${c.id}`} aria-label={`#${rank} ${c.title}`} className="group relative flex shrink-0 items-end">
      <span
        aria-hidden
        className="-me-6 select-none text-[150px] font-black leading-[0.8] tracking-[-0.06em] text-transparent max-md:text-[120px]"
        style={{ WebkitTextStroke: "2px rgba(168,85,247,0.55)", backgroundImage: "linear-gradient(180deg, rgba(168,85,247,0.35), rgba(91,33,182,0))", WebkitBackgroundClip: "text", backgroundClip: "text" }}
      >
        {rank}
      </span>
      <span className="relative h-[176px] w-[328px] overflow-clip rounded-[16px] border border-fg/[0.12] transition-transform duration-[550ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.037] max-md:h-[150px] max-md:w-[280px]">
        <span className="absolute inset-0" style={{ background: thumbBg(c) }} />
        <span className="absolute inset-x-0 bottom-0 p-3 text-sm font-semibold text-white" style={{ background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.7))" }}>
          {c.title}
        </span>
      </span>
    </Link>
  );
}

/** Grid card for "Your campaigns": fills its column, shows a Joined badge and a View campaign button. */
export function JoinedCampaignCard({ c, joinedDaysAgo }: { c: Campaign; joinedDaysAgo: number }) {
  const pct = (c.paid / c.budget) * 100;
  return (
    <Link
      href={`/campaigns/${c.id}`}
      aria-label={`Preview ${c.title}`}
      className="group relative block w-full rounded-[16px] bg-card-bg text-start transition-transform duration-[550ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.037] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transform-none"
    >
      <span className="pointer-events-none absolute inset-0 rounded-[16px] opacity-0 shadow-[0_9px_20px_rgba(0,0,0,0.49),0_36px_36px_rgba(0,0,0,0.42),0_81px_49px_rgba(0,0,0,0.25)] transition-opacity duration-[550ms] group-hover:opacity-100" />
      <div className="relative aspect-[328/176] w-full overflow-clip rounded-t-[16px] bg-thumb-bg">
        <span
          aria-hidden
          className="absolute inset-0 transition-[scale] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.05]"
          style={{ background: thumbBg(c) }}
        />
        <span className="absolute end-[7.5px] top-[7.5px] flex items-center">
          <span className="flex h-6 items-center gap-1 rounded-full bg-black/45 px-2 text-[#34D399] backdrop-blur-[13.7px]">
            <CheckCircleIcon className="size-3" />
            <span className="text-xs font-medium">Joined</span>
          </span>
        </span>
        <span className="pointer-events-none absolute inset-0 rounded-t-[16px] border border-fg/[0.12]" />
      </div>

      <div className="flex w-full flex-col gap-3 p-3">
        <div className="flex w-full flex-col gap-2">
          <div className="flex w-full items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1">
              <OwnerAvatar c={c} ring />
              <span className="truncate text-xs font-medium leading-[1.2] text-page-text">{c.owner.name}</span>
              {c.owner.verified && <VerifiedIcon className="size-3.5 shrink-0" />}
              <span className="shrink-0 text-xs font-medium leading-[1.2] text-page-text/40">·</span>
              <span className="shrink-0 whitespace-nowrap text-xs font-medium leading-[1.2] text-page-text/40">{joinedDaysAgo === 0 ? "Today" : `${ageLabel(joinedDaysAgo)} ago`}</span>
            </span>
            <PlatformStack platforms={c.platforms} />
          </div>
          <div className="flex w-full flex-col gap-2">
            <span className="w-full truncate text-[17px] font-semibold leading-[22px] text-page-text tracking-display max-md:text-xs max-md:leading-[17px]">
              {c.title}
            </span>
            <div className="flex w-full items-center justify-between gap-2">
              <span className="flex min-w-0 items-center truncate whitespace-nowrap text-xs font-semibold leading-[1.2]">
                <span className="text-page-text">{naira(c.paid)}</span>
                <span className="text-page-text/65">/{naira(c.budget)}</span>
              </span>
              <span className="flex shrink-0 items-center">
                <span className="-me-1 flex h-6 items-center justify-center rounded-full bg-pill-bg py-[3px] ps-1.5 pe-2">
                  <span className="flex items-center gap-0.5">
                    <PeopleIcon className="size-3.5" />
                    <span className="whitespace-nowrap text-xs font-semibold leading-[1.2] text-page-text">{c.creators}</span>
                  </span>
                </span>
                <RatePill rate={c.rate} />
              </span>
            </div>
          </div>
        </div>
        <ProgressTrack pct={pct} />
        <span className="flex h-[34px] w-full items-center justify-center rounded-full bg-inverse text-[13px] font-medium leading-none text-inverse-text tracking-display">
          View campaign
        </span>
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[16px] opacity-0 shadow-[inset_0_0_0_1px_#000] transition-opacity duration-[550ms] group-hover:opacity-100" />
    </Link>
  );
}
