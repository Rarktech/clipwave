import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OwnerAvatar, rateText, thumbBg } from "@/components/campaign-card";
import { ShareButton, ShowMore } from "@/components/campaign-detail";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChatIcon,
  EyeIcon,
  GamepadIcon,
  ImagesIcon,
  LineChartIcon,
  LockIcon,
  PeopleIcon,
  PlatformIcon,
} from "@/components/icons";
import { brief, campaigns, getCampaign, PLATFORM_NAME, type Campaign } from "@/lib/campaigns";
import { naira } from "@/lib/format";
import { ownerSlug } from "@/lib/owners";

export function generateStaticParams() {
  return campaigns.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/campaigns/[id]">) {
  const { id } = await params;
  return { title: getCampaign(id)?.title ?? "Campaign" };
}

export default function CampaignPage({ params }: PageProps<"/campaigns/[id]">) {
  return (
    <Suspense fallback={<CampaignSkeleton />}>
      <CampaignContent params={params} />
    </Suspense>
  );
}

function CampaignSkeleton() {
  return <div className="h-[313px] animate-[skel_1.6s_ease-in-out_infinite] bg-thumb-bg" />;
}

function launchedLabel(days: number) {
  if (days < 1) return "Launched today";
  if (days < 7) return `Launched ${days} day${days === 1 ? "" : "s"} ago`;
  if (days < 30) {
    const w = Math.floor(days / 7);
    return `Launched ${w} week${w === 1 ? "" : "s"} ago`;
  }
  const m = Math.floor(days / 30);
  return `Launched ${m} month${m === 1 ? "" : "s"} ago`;
}

async function CampaignContent({ params }: { params: PageProps<"/campaigns/[id]">["params"] }) {
  const { id } = await params;
  const c = getCampaign(id);
  if (!c) notFound();

  const pct = (c.paid / c.budget) * 100;
  const left = c.budget - c.paid;
  const perK = c.rate.kind === "fixed" ? c.rate.perK : c.rate.kind === "range" ? c.rate.minPerK : Math.min(c.rate.nigeriaPerK, c.rate.restPerK);
  const minPayout = (perK * c.minViewsToPay) / 1000;
  const maxPayout = Math.round(c.budget * 0.01);
  const ownerCount = campaigns.filter((x) => x.owner.name === c.owner.name).length;

  return (
    <div className="pb-2">
      {/* Hero */}
      <div className="relative flex min-h-[313px] flex-col justify-end overflow-clip [transform:translateZ(0)]" style={{ backgroundColor: c.thumb[0] }}>
        <div className="absolute inset-0" style={{ background: `linear-gradient(to right, ${c.thumb[0]} 0%, ${c.thumb[0]} 32%, ${c.thumb[1]} 68%, ${c.thumb[1]} 100%)` }} />
        <div aria-hidden className="absolute inset-0 scale-[1.8] blur-[60px]" style={{ background: thumbBg(c) }} />
        <div
          aria-hidden
          className="absolute inset-y-0 left-1/2 aspect-video h-full -translate-x-1/2"
          style={{ background: thumbBg(c), maskImage: "linear-gradient(to right, transparent 0%, black 28%, black 72%, transparent 100%)" }}
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-[42%]" style={{ background: `linear-gradient(to right, ${c.thumb[0]} 12%, transparent 100%)` }} />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[42%]" style={{ background: `linear-gradient(to left, ${c.thumb[1]} 12%, transparent 100%)` }} />
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55), transparent 65%)" }} />

        <div className="relative flex w-full flex-col gap-3 px-6 pt-24 pb-6 max-sm:px-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 lg:w-[360px]">
            <Link href={`/b/${ownerSlug(c.owner.name)}`} className="flex w-fit items-center rounded-[8px] bg-black/45 transition-colors hover:bg-black/55">
              <span className="flex items-center gap-1.5 p-1.5">
                <span className="flex size-4 [&>span]:size-4 [&>span]:rounded-[4px]"><OwnerAvatar c={c} ring /></span>
                <span className="whitespace-nowrap text-xs font-medium leading-none text-white">{c.owner.name}</span>
              </span>
              <span className="relative w-6 self-stretch border-l-[0.5px] border-fg/10">
                <ArrowRightIcon className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-white opacity-50" />
              </span>
            </Link>
            <h1 className="mt-2.5 line-clamp-2 text-xl font-semibold leading-[1.3] text-white tracking-display [overflow-wrap:anywhere]">{c.title}</h1>
          </div>
          <div className="min-w-0 lg:w-[251px] lg:shrink-0">
            <ShowMore text={brief(c)} />
          </div>
        </div>

        <div className="absolute end-5 top-5 z-10 flex items-center gap-2">
          <Link
            href="/support"
            className="flex h-[35px] shrink-0 items-center gap-1.5 rounded-full bg-white ps-3 pe-3.5 text-sm font-medium leading-none text-[#171717] shadow-[0_2px_8px_rgba(0,0,0,0.25)] tracking-display transition-transform hover:scale-105 active:scale-95"
          >
            <ChatIcon className="size-4" />
            Support
          </Link>
          <ShareButton />
        </div>
      </div>

      {/* Detail pills + join */}
      <div className="flex items-center justify-between gap-3 border-b-[0.5px] border-fg/[0.06] p-4">
        <section aria-label="Campaign details" className="flex min-w-0 flex-1 flex-wrap items-center gap-[5px]">
          <Pill><EyeIcon className="size-4" />Accepting clips</Pill>
          <Pill><CalendarIcon className="size-4" />{launchedLabel(c.daysLive)}</Pill>
          {c.platforms.map((p) => (
            <span key={p} title={PLATFORM_NAME[p]} className="pill-outline flex size-7 shrink-0 items-center justify-center rounded-full">
              <PlatformIcon platform={p} className="size-3.5 text-page-text" aria-label={PLATFORM_NAME[p]} />
            </span>
          ))}
          <Pill><GamepadIcon className="size-4" />{c.category}</Pill>
          <Pill><PeopleIcon className="size-4" />{c.creators.toLocaleString("en-NG")}</Pill>
          <Pill className="text-[#C084FC]"><EyeIcon className="size-4" />Per 1K views</Pill>
        </section>
        <div className="flex shrink-0 items-center max-lg:max-w-[45%]">
          <JoinButton />
        </div>
      </div>

      <div className="flex flex-col gap-2 p-4">
        {/* One card per platform */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:[&>*:last-child:nth-child(3n+1)]:col-span-full">
          {c.platforms.map((p) => (
            <Card key={p}>
              <CardHead icon={<PlatformIcon platform={p} className="size-3.5" />} title={PLATFORM_NAME[p]} />
              <dl className="flex divide-x-[0.5px] divide-fg/[0.06] bg-fg/[0.012]">
                <Cell label="Per 1K views" value={rateText(c.rate)} />
                <Cell label="Min payout" value={naira(minPayout)} />
                <Cell label="Max payout" value={naira(maxPayout)} />
              </dl>
            </Card>
          ))}
        </div>

        {/* Budget */}
        <Card>
          <CardHead icon={<LineChartIcon className="size-3.5" />} title="Budget" />
          <div className="bg-fg/[0.012] px-5 py-4">
            <span className="text-xl font-semibold leading-[1.2] text-page-text [overflow-wrap:anywhere]">
              {naira(c.paid)}
              <span className="font-medium opacity-50"> / </span>
              <span className="opacity-60">{naira(c.budget)}</span>
            </span>
            <div className="relative mt-4 h-2 w-full rounded-full bg-fg/[0.08]">
              <div
                className="absolute inset-y-0 start-0 h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: `${Math.min(100, pct)}%`,
                  minWidth: 8,
                  background: "linear-gradient(#00b874 0%, #009961 100%)",
                  boxShadow: "0 4px 4px rgba(0,0,0,0.04), 0 1.5px 2.5px rgba(0,0,0,0.07), inset 0 0 0 1px rgba(255,255,255,0.3)",
                }}
              />
            </div>
          </div>
          <div className="border-t-[0.5px] border-fg/[0.06] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(0,153,97,0.04)_115%)] py-4 ps-5 pe-4">
            <p className="text-xs leading-normal text-page-text">
              <span className="font-semibold text-money">{naira(left)}</span>{" "}
              {pct < 75 ? "still up for grabs, plenty of room to join." : "left in the pot. Join soon before it runs out."}
            </p>
          </div>
        </Card>

        {/* Reference materials */}
        <Card className="flex flex-col">
          <div className="flex flex-wrap items-center gap-x-[7px] gap-y-4 border-b-[0.5px] border-fg/[0.06] p-4">
            <ImagesIcon className="size-3.5 text-page-text opacity-80" />
            <span className="text-sm font-medium leading-none text-page-text tracking-display">Reference materials</span>
            <span className="ms-auto flex items-center gap-1.5 text-xs text-page-text-muted">1 file<LockIcon className="size-3.5" /></span>
          </div>
          <div className="flex flex-col items-center justify-center gap-[9px] bg-fg/[0.012] py-6">
            <LockIcon className="size-3.5 opacity-40" />
            <p className="text-center text-xs leading-[1.3] text-page-text opacity-40">Visible once you join</p>
          </div>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <span className="flex min-w-0 items-center gap-[7px]">
            <LockIcon className="size-3.5 shrink-0 text-page-text opacity-80" />
            <span className="text-sm font-medium leading-[1.35] text-page-text tracking-display">Join to unlock 1 file</span>
          </span>
          <JoinButton />
        </Card>
      </div>

      {/* Top clippers */}
      <section className="flex flex-col gap-4 px-6 pt-[25px] pb-[26px] max-sm:px-4">
        <div className="flex items-end justify-between gap-3 px-2 max-sm:flex-col max-sm:items-start">
          <h2 className="text-[32px] font-medium leading-none text-page-text tracking-display max-sm:text-[26px]">Top clippers</h2>
          <p className="text-sm font-medium leading-tight text-page-text opacity-50 tracking-display">
            {c.creators.toLocaleString("en-NG")} creators are earning here. Join to see who.
          </p>
        </div>
        <div className="flex gap-2 p-2 max-sm:p-0">
          {[1, 2, 3].map((rank) => (
            <div key={rank} className="flex min-w-0 flex-1 flex-col items-center gap-3 overflow-clip rounded-[8px] border-[0.5px] border-fg/[0.06]">
              <div className="flex w-full items-center justify-between p-3 text-[13px] font-medium text-page-text">
                <span>Rank</span>
                <span>{rank}</span>
              </div>
              <div className="flex h-[184px] w-full items-center justify-center pb-2 max-sm:h-[110px]">
                <Medal rank={rank} />
              </div>
              <div className="flex w-full items-center justify-between gap-2 bg-fg/[0.01] p-3">
                <span className="min-w-0 truncate text-[13px] font-medium text-page-text opacity-40">Hidden until you join</span>
                <LockIcon className="size-3.5 shrink-0 opacity-80" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Views */}
      <section className="flex flex-col gap-6 px-6 pt-[25px] pb-[26px] max-sm:px-4">
        <div className="flex flex-col gap-[17px] px-2 font-medium text-page-text">
          <h2 className="text-[32px] leading-none tracking-display max-sm:text-[26px]">Views</h2>
          <p className="text-sm leading-none opacity-60 tracking-display">Join to see how this campaign is performing.</p>
        </div>
        <div className="relative flex h-[262px] items-center justify-center overflow-hidden rounded-[12px] border-[0.5px] border-dashed border-fg/[0.12]">
          <svg aria-hidden className="absolute inset-0 size-full text-page-text" preserveAspectRatio="none" viewBox="0 0 400 100">
            <path d="M0,92 C60,90 90,84 140,74 C190,64 220,58 270,40 C320,24 360,16 400,8 L400,100 L0,100 Z" fill="currentColor" fillOpacity="0.035" />
            <path d="M0,92 C60,90 90,84 140,74 C190,64 220,58 270,40 C320,24 360,16 400,8" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="relative inline-flex items-center gap-[7px] rounded-full border-[0.5px] border-fg/[0.06] bg-card-bg px-3 py-2 text-[13px] font-medium text-page-text tracking-display">
            <LockIcon className="size-3.5 opacity-80" />
            Join to see views
          </span>
        </div>
      </section>

      {/* Sticky "More from" bar */}
      <div className="pointer-events-none sticky bottom-0 z-20 px-6 pb-6 max-sm:px-4 max-sm:pb-4">
        <div className="mx-auto flex h-16 max-w-[640px] items-end justify-center">
          <Link
            href={`/b/${ownerSlug(c.owner.name)}`}
            className="group badge-accent pointer-events-auto relative isolate flex h-16 min-w-0 flex-1 items-center gap-3 rounded-full p-3 shadow-[0_4px_12px_rgba(0,0,0,0.12)] outline-none transition-transform duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="relative flex size-10 shrink-0 [&>span]:size-10 [&>span]:rounded-full">
              <OwnerAvatar c={c} />
            </span>
            <span className="flex min-w-0 flex-auto flex-col">
              <span className="flex min-w-0 text-[15px] font-semibold leading-none text-white">
                <span className="shrink-0 whitespace-pre">More from </span>
                <span className="truncate">{c.owner.name}</span>
              </span>
              <span className="block truncate pt-1 text-[13px] font-medium leading-none text-white/80">
                {ownerCount} campaign{ownerCount === 1 ? "" : "s"} launched
              </span>
            </span>
            <span className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-white/20 px-3.5 text-[15px] font-medium leading-none text-white transition-colors duration-200 group-hover:bg-white group-hover:text-accent max-sm:aspect-square max-sm:px-0">
              <span className="pe-2 max-sm:hidden">View profile</span>
              <span aria-hidden className="relative flex size-4 overflow-hidden">
                <ArrowRightIcon className="size-4 opacity-80 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[125%] group-hover:opacity-0" />
                <ArrowRightIcon className="absolute inset-0 size-4 -translate-x-[125%] opacity-0 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0 group-hover:opacity-100" />
              </span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function JoinButton() {
  return (
    <button
      type="button"
      className="badge-accent inline-flex h-9 flex-none cursor-pointer items-center justify-center rounded-full px-3.5 text-sm font-medium leading-none text-white tracking-display transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] max-lg:h-auto max-lg:min-h-9 max-lg:py-2 max-lg:text-center max-lg:text-balance"
    >
      Join campaign
    </button>
  );
}

function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`pill-outline flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium leading-none tracking-display ${className || "text-page-text"}`}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`overflow-clip rounded-[12px] border-[0.5px] border-fg/[0.06] bg-card-bg shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${className}`}>
      {children}
    </div>
  );
}

function CardHead({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-[7px] border-b-[0.5px] border-fg/[0.06] p-4">
      <span className="flex size-3.5 items-center justify-center text-page-text opacity-80">{icon}</span>
      <span className="text-sm font-medium leading-none text-page-text tracking-display">{title}</span>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1 p-4">
      <dt className="truncate text-[10px] leading-none text-page-text opacity-50">{label}</dt>
      <dd className="mt-5 truncate text-sm font-medium leading-none text-page-text">{value}</dd>
    </div>
  );
}

/** Flat medal, greyed out while ranks are hidden */
function Medal({ rank }: { rank: number }) {
  const fill = ["#d4a93c", "#c9ccd1", "#b87745"][rank - 1];
  return (
    <svg viewBox="0 0 120 140" role="img" aria-label={`Rank ${rank} medal`} className="h-full max-h-[150px] w-auto" style={{ filter: "grayscale(1)", opacity: 0.35 }}>
      <path d="M38 0h18l14 44H52z" fill="#7c7c7c" />
      <path d="M82 0H64L50 44h18z" fill="#9a9a9a" />
      <circle cx="60" cy="88" r="44" fill={fill} />
      <circle cx="60" cy="88" r="34" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
      <text x="60" y="102" textAnchor="middle" fontSize="40" fontWeight="700" fill="rgba(0,0,0,0.45)">{rank}</text>
    </svg>
  );
}
