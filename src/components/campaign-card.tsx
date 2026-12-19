import Link from "next/link";
import { PLATFORM_NAME, type Campaign, type Rate } from "@/lib/campaigns";
import { naira, views } from "@/lib/format";
import { BoltIcon, CheckCircleIcon, PeopleIcon, PlatformIcon, VerifiedIcon } from "@/components/icons";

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

/** CSS background for a campaign's thumbnail: the uploaded cover if there is one, else its colours. */
export function thumbBg(c: Campaign) {
  const colours = `linear-gradient(135deg, ${c.thumb[0]} 0%, ${c.thumb[1]} 100%)`;
  return c.cover ? `center / cover no-repeat url("${c.cover.replace(/"/g, "%22")}"), ${colours}` : colours;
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

// Same fill as the campaign page's budget bar
const FILL = {
  background: "linear-gradient(#00b874 0%, #009961 100%)",
  boxShadow: "0 4px 4px rgba(0,0,0,0.04), 0 1.5px 2.5px rgba(0,0,0,0.07), inset 0 0 0 1px rgba(255,255,255,0.3)",
};

/**
 * Campaign card used everywhere: Discover, the creator page, brand pages, the builder preview and "Your campaigns".
 * `hidden` marks marquee copies. `joinedDaysAgo` turns it into the joined version. Joined and `fluid` cards fill their grid cell.
 */
export function CampaignCard({ c, hidden = false, joinedDaysAgo, fluid = false }: { c: Campaign; hidden?: boolean; joinedDaysAgo?: number; fluid?: boolean }) {
  const joined = joinedDaysAgo !== undefined;
  const pct = c.budget > 0 ? Math.min(100, (c.paid / c.budget) * 100) : 0;
  const left = Math.max(0, c.budget - c.paid);
  const h = c.owner.hue;
  return (
    <Link
      href={`/campaigns/${c.id}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `${c.title} by ${c.owner.name}`}
      className={`group relative block shrink-0 rounded-[24px] p-px transition-[translate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:hover:translate-y-0 ${joined || fluid ? "w-full" : "w-[300px] max-sm:w-[264px]"}`}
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
          {!c.cover && <span aria-hidden className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:linear-gradient(160deg,#000,transparent_65%)]" />}
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(0,0,0,0.45))]" />
          {joined ? (
            <span className="absolute start-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/45 py-1 ps-1.5 pe-2.5 text-[11px] font-semibold text-white backdrop-blur-md">
              <CheckCircleIcon className="size-3.5 text-[#34d399]" />
              Joined · {joinedDaysAgo === 0 ? "Today" : `${ageLabel(joinedDaysAgo)} ago`}
            </span>
          ) : c.fastReview ? (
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

/** "Your campaigns" grid card: the shared card with a Joined label, filling its column. */
export function JoinedCampaignCard({ c, joinedDaysAgo }: { c: Campaign; joinedDaysAgo: number }) {
  return <CampaignCard c={c} joinedDaysAgo={joinedDaysAgo} />;
}
