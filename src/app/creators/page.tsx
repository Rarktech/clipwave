import Link from "next/link";
import { btn } from "@/components/brand-styles";
import { Check, Faq } from "@/components/landing";
import { EarningsCalculator } from "@/components/creators";
import { CampaignCard } from "@/components/campaign-card";
import { getCampaigns } from "@/lib/data";
import { BANKS } from "@/lib/account";
import { naira } from "@/lib/format";
import { CompassIcon, FilmIcon, ImagesIcon, LinkIcon, PencilIcon, UploadIcon, WalletIcon } from "@/components/icons";
import { BRAND_NAME } from "@/lib/brand";

export const metadata = { title: `${BRAND_NAME} for creators - Get paid in naira for your views` };


const STEPS = [
  { Icon: CompassIcon, title: "Pick a campaign", body: "Browse live briefs from Nigerian brands, artists and shows. Join the ones that fit your page." },
  { Icon: UploadIcon, title: "Post and drop the link", body: "Post on your own TikTok, Instagram, YouTube or X, then paste the link here. Your account stays yours." },
  { Icon: WalletIcon, title: "Get paid in naira", body: "Approved views turn into money in your wallet. Send it to your bank whenever you like." },
];

const KINDS = [
  { Icon: FilmIcon, title: "Clipping", body: "Cut the best moments from podcasts, shows, matches and streams." },
  { Icon: PencilIcon, title: "Sound", body: "Use an artist's new song in your videos and help it trend." },
  { Icon: ImagesIcon, title: "Logo", body: "Place a brand's logo or product naturally in your content." },
  { Icon: LinkIcon, title: "UGC", body: "Film original videos for brands, on camera or faceless." },
];

const NICHES = ["Afrobeats", "Comedy skits", "Nollywood", "Football", "Podcasts", "Gaming", "Food", "Fintech", "Fashion", "Faith", "Tech", "Street interviews"];

const PATH = [
  { day: "Day 0", title: "You submit", body: "Paste your link. It's checked against the brief." },
  { day: "Days 1-7", title: "Views count", body: "Approved clips earn on every real view." },
  { day: "+3 days", title: "Short hold", body: "We check for bot views before releasing it." },
  { day: "Anytime", title: "To your bank", body: "Withdraw from ₦1,000. Free from ₦5,000." },
];

const FAQ: [string, string][] = [
  ["Do I need lots of followers?", "No. You're paid on the views each post gets, not your follower count. New pages earn on the same rate as big ones."],
  ["How do I join my first campaign?", "Open Discover and join any campaign that fits your style. Some take everyone; others ask you to apply first and say so on the campaign page."],
  ["Why was my submission rejected?", "Usually the brief: wrong platform, missing tag or disclosure, reused content, or the post being edited or deleted after you submitted. The rejection note tells you which."],
  ["When do I get paid?", "Views earn for 7 days in a round, then sit in a 3-day hold while we check for bots. After that the money is in your wallet and you can withdraw it."],
  ["How do I get my money out?", "Withdraw to any Nigerian bank or wallet (GTBank, Kuda, OPay, Moniepoint and more) from ₦1,000. Withdrawals of ₦5,000 or more are free; smaller ones cost ₦50."],
  ["Does Clipwave take a cut of my earnings?", "No. Brands pay our fee on top of their budget, so the rate you see on a campaign is what you earn."],
];

export default async function CreatorsPage() {
  const campaigns = await getCampaigns();
  const liveBudget = campaigns.reduce((s, c) => s + (c.budget - c.paid), 0);
  return (
    <div className="min-h-screen overflow-x-hidden">
      <nav className="sticky top-0 z-30 bg-page-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-display">
            <span className="bg-accent-gradient size-7 rounded-lg" /> {BRAND_NAME}
          </Link>
          <div className="hidden gap-5 text-sm text-page-text-muted lg:flex">
            <Link href="/discover" className="hover:text-page-text">Discover</Link>
            <span className="text-page-text">For creators</span>
            <Link href="/" className="hover:text-page-text">For brands</Link>
            <a href="#faq" className="hover:text-page-text">FAQ</a>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className={`${btn.secondary} hidden sm:inline-flex`}>Log in</Link>
            <Link href="/signup" className={`${btn.inverse} h-[39px]`}>Start earning</Link>
          </div>
        </div>
      </nav>

      <main className="px-4 pb-24">
        {/* Hero */}
        <section className="mx-auto max-w-[1100px] pt-14 text-center sm:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full bg-money/12 px-3 py-1.5 text-[13px] font-medium text-money">
            <span className="size-1.5 animate-pulse rounded-full bg-money" /> {naira(liveBudget)} up for grabs right now
          </span>
          <h1 className="mx-auto mt-5 max-w-[820px] text-[clamp(36px,7vw,64px)] leading-[0.98] font-bold tracking-display">
            Your clips are worth <span className="text-accent-gradient">real money.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[520px] text-base text-page-text-muted sm:text-lg">
            Post for Nigerian brands and artists on the pages you already run. Get paid in naira for every real view.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="bg-accent-gradient inline-flex h-12 items-center rounded-full px-7 text-[15px] font-semibold text-white">Start earning</Link>
            <Link href="/discover" className={`${btn.secondary} h-12 px-7 text-[15px]`}>Browse campaigns</Link>
          </div>
          <div className="mt-12 sm:mt-16">
            <EarningsCalculator campaigns={campaigns.slice(0, 4)} />
          </div>
        </section>

        {/* Live campaigns marquee */}
        <section className="mt-24">
          <div className="mx-auto flex max-w-[1100px] flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[28px] font-bold tracking-display sm:text-[40px]">Live right now</h2>
              <p className="mt-1 text-page-text-muted">{campaigns.length} campaigns paying today. New ones drop every week.</p>
            </div>
            <Link href="/discover" className={btn.secondary}>See all campaigns</Link>
          </div>
          <div className="group relative mt-8 -mx-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div className="flex w-max gap-6 pr-6 animate-[clips-marquee_70s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
              {[...campaigns, ...campaigns].map((c, i) => (
                <div key={i} className="shrink-0" aria-hidden={i >= campaigns.length}>
                  <CampaignCard c={c} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto mt-28 max-w-[1100px]">
          <h2 className="text-center text-[32px] font-bold tracking-display sm:text-[44px]">Three steps to your first naira</h2>
          <ol className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-3 md:gap-4">
            {STEPS.map(({ Icon, title, body }, i) => (
              <li key={title} className="relative overflow-hidden rounded-[24px] bg-fg/[0.04] p-6 sm:p-7">
                <span className="absolute top-4 right-6 text-[72px] leading-none font-bold text-fg/[0.06] tabular-nums">{i + 1}</span>
                <span className="grid size-11 place-items-center rounded-2xl bg-accent/15 text-accent-400"><Icon className="size-5" /></span>
                <h3 className="mt-10 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-page-text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Campaign kinds + niches */}
        <section className="mx-auto mt-28 grid max-w-[1100px] grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div>
            <h2 className="text-[32px] font-bold tracking-display sm:text-[44px]">Make what you&apos;re already good at</h2>
            <p className="mt-4 text-page-text-muted">Four kinds of campaign, across the niches Nigerians actually watch.</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {NICHES.map((n) => (
                <span key={n} className="rounded-full border-[0.5px] border-fg/10 px-3.5 py-1.5 text-sm text-page-text-muted">{n}</span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
            {KINDS.map(({ Icon, title, body }) => (
              <div key={title} className="rounded-[22px] border-[0.5px] border-fg/10 bg-card-bg p-5">
                <Icon className="size-6 text-accent-400" />
                <h3 className="mt-6 text-lg font-semibold">{title} campaigns</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-page-text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Payout path */}
        <section className="mx-auto mt-28 max-w-[1100px] overflow-hidden rounded-[32px] bg-card-bg p-6 sm:p-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[32px] font-bold tracking-display sm:text-[44px]">From post to bank, <span className="text-money">no chasing</span></h2>
              <p className="mt-3 max-w-[520px] text-page-text-muted">No invoices, no DMs asking when you&apos;ll be paid. You can see every step in your Earnings page.</p>
            </div>
          </div>
          <ol className="relative mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-4 sm:gap-4">
            <span aria-hidden className="absolute top-[11px] right-[calc(25%-24px)] left-3 hidden h-[2px] bg-gradient-to-r from-accent via-accent to-money sm:block" />
            {PATH.map((p, i) => (
              <li key={p.title} className="relative flex gap-4 sm:block">
                <span className={`relative z-10 grid size-6 shrink-0 place-items-center rounded-full ring-4 ring-card-bg ${i === PATH.length - 1 ? "bg-money" : "bg-accent"}`}>
                  <span className="size-2 rounded-full bg-white" />
                </span>
                <div className="sm:mt-5">
                  <p className="text-xs font-medium tracking-wide text-page-text-muted uppercase">{p.day}</p>
                  <p className="mt-1 font-semibold">{p.title}</p>
                  <p className="mt-1 text-sm text-page-text-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 border-t-[0.5px] border-fg/10 pt-6">
            <p className="text-sm text-page-text-muted">Withdraw to any Nigerian bank or wallet</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {BANKS.map((b) => (
                <span key={b} className="rounded-full bg-fg/[0.05] px-3 py-1 text-[13px]">{b}</span>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto mt-28 max-w-[720px] scroll-mt-20">
          <h2 className="mb-8 text-center text-[32px] font-bold tracking-display sm:text-[44px]">Before you ask</h2>
          <Faq items={FAQ} />
          <p className="mt-6 text-center text-sm text-page-text-muted">
            Still stuck? <Link href="/support" className="font-medium text-accent-400 hover:underline">Talk to support</Link>
          </p>
        </section>

        {/* CTA */}
        <section className="relative mx-auto mt-28 max-w-[1100px] overflow-hidden rounded-[32px] bg-card-bg px-6 py-12 sm:px-14 sm:py-16">
          <div aria-hidden className="bg-accent-gradient pointer-events-none absolute -right-20 -bottom-32 size-[420px] rounded-full opacity-40 blur-[90px]" />
          <div className="relative max-w-[520px]">
            <h2 className="text-[32px] leading-[1.05] font-bold tracking-display sm:text-[48px]">Your next post could pay your data bill.</h2>
            <ul className="mt-6 space-y-2.5">
              <Check>Free to join, no follower minimum</Check>
              <Check>Keep 100% of the campaign rate</Check>
              <Check>Paid in naira to your own bank</Check>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className={`${btn.inverse} h-12 px-7 text-[15px]`}>Start earning</Link>
              <Link href="/discover" className={`${btn.secondary} h-12 px-7 text-[15px]`}>Browse campaigns</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-[0.5px] border-fg/10 px-4 py-8 text-center text-sm text-page-text-muted">
        © 2026 {BRAND_NAME} · <Link href="/" className="hover:text-page-text">For brands</Link> · <Link href="/discover" className="hover:text-page-text">Discover</Link> · <Link href="/signup" className="hover:text-page-text">Sign up</Link>
      </footer>
    </div>
  );
}
