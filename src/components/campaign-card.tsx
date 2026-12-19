import Link from "next/link";
import type { Campaign, Platform, Rate } from "@/lib/campaigns";
import { naira, views } from "@/lib/format";
import { CheckCircleIcon, FlameIcon, GlobeIcon, PeopleIcon, PlatformIcon, VerifiedIcon } from "@/components/icons";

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

export function CampaignCard({ c }: { c: Campaign }) {
  const pct = (c.paid / c.budget) * 100;
  return (
    <Link
      href={`/campaigns/${c.id}`}
      aria-label={`Preview ${c.title}`}
      className="group relative block w-[328px] shrink-0 rounded-[16px] bg-card-bg text-start transition-transform duration-[550ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.037] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transform-none max-md:w-[280px]"
    >
      <span className="pointer-events-none absolute inset-0 rounded-[16px] opacity-0 shadow-[0_9px_20px_rgba(0,0,0,0.49),0_36px_36px_rgba(0,0,0,0.42),0_81px_49px_rgba(0,0,0,0.25),0_144px_58px_rgba(0,0,0,0.07)] transition-opacity duration-[550ms] group-hover:opacity-100" />
      <div className="relative h-[176px] w-full overflow-clip rounded-t-[16px] bg-thumb-bg max-md:h-[150px]">
        <span aria-hidden className="absolute inset-0 animate-[skel_1.6s_ease-in-out_infinite] bg-fg/[0.03]" />
        <span
          aria-hidden
          className="absolute inset-0 transition-[scale] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.05]"
          style={{ background: thumbBg(c) }}
        />
        {c.fastReview && (
          <span className="absolute end-[7.5px] top-[7.5px] flex items-center">
            <span className="badge-accent flex items-center gap-1 whitespace-nowrap rounded-[8px] py-[5px] ps-1.5 pe-2 text-xs font-medium leading-[1.4] text-white tracking-display">
              <FlameIcon className="size-[13px] shrink-0" />
              Fast review
            </span>
          </span>
        )}
        <span className="absolute start-[7.5px] top-[7.5px] flex max-w-[60%] items-center">
          <span className="whitespace-nowrap rounded-[8px] bg-black/45 px-[7px] py-[5px] text-xs font-medium leading-[1.4] text-white tracking-display backdrop-blur-[13.7px]">
            Paid from {views(c.minViewsToPay)} views
          </span>
        </span>
        <span className="pointer-events-none absolute inset-0 rounded-t-[16px] border border-fg/[0.12]" />
      </div>

      <div className="flex w-full flex-col gap-3 p-3">
        <div className="flex w-full flex-col gap-2">
          <div className="flex w-full items-center justify-between gap-2">
            <OwnerRow c={c} />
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
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[16px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ backgroundImage: "linear-gradient(180deg, rgba(124,58,237,0) 90.2%, rgba(124,58,237,0.1) 103.6%)" }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[16px] opacity-0 shadow-[inset_0_0_0_1px_#000] transition-opacity duration-[550ms] group-hover:opacity-100" />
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
