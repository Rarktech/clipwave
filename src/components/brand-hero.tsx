"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRightIcon, BuildingIcon, CheckCircleIcon, CheckIcon, HelpIcon, HomeIcon, InboxIcon, InfoIcon, MegaphoneIcon, PlusIcon, WalletIcon } from "@/components/icons";
import { CampaignManage } from "@/components/campaign-manage";
import { BRAND_NAME } from "@/lib/brand";
import { business, ownedCampaigns } from "@/lib/owner";
import { naira, nairaFull } from "@/lib/format";

const EASE = [0.16, 1, 0.3, 1] as const;
const HEADLINE = ["Turn", "Nigerian", "creators", "into", "your"];

export function BrandHero({ pot, count }: { pot: number; count: number }) {
  const reduce = useReducedMotion();

  // Gentle parallax: the stage leans a little toward the pointer
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-4, 4]);
  const rotX = useTransform(sy, [-1, 1], [3, -3]);
  const near = useTransform(sx, [-1, 1], [-14, 14]);
  const nearY = useTransform(sy, [-1, 1], [-10, 10]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <section className="relative -mx-4 overflow-hidden px-4 pb-10" onPointerMove={onMove} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <Aurora />

      <div className="relative mx-auto max-w-[1000px] pt-14 text-center sm:pt-20">
        <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <Link
            href="/discover"
            className="group inline-flex items-center gap-2 rounded-full bg-card-bg/70 py-1 ps-1 pe-3 text-[13px] font-medium text-page-text shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(124,58,237,0.5)] ring-[0.5px] ring-fg/10 backdrop-blur-md transition-colors ring-inset hover:bg-card-bg"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#009961]/12 px-2 py-0.5 text-xs font-semibold text-money">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00b874] opacity-60 motion-reduce:animate-none" />
                <span className="relative size-1.5 rounded-full bg-[#00b874]" />
              </span>
              Live
            </span>
            <span><span className="font-semibold">{naira(pot)}</span> paying creators across {count} campaigns</span>
            <ArrowRightIcon className="size-3 text-page-text-muted transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <h1 className="mx-auto mt-7 max-w-[920px] text-[clamp(38px,8vw,56px)] leading-[0.98] font-bold tracking-[-0.045em] lg:text-[76px]">
          {HEADLINE.map((w, i) => (
            <motion.span
              key={w}
              className="inline-block"
              initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.08 + i * 0.06, ease: EASE }}
            >
              {w}&nbsp;
            </motion.span>
          ))}
          <motion.span
            className="inline-block bg-[linear-gradient(110deg,#c084fc,#7c3aed_35%,#a855f7_55%,#5b21b6_80%,#c084fc)] [background-size:200%_100%] bg-clip-text text-transparent motion-safe:animate-[hero-sheen_7s_ease-in-out_infinite]"
            initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.42, ease: EASE }}
          >
            marketing team
          </motion.span>
        </h1>

        <motion.p
          className="mx-auto mt-6 max-w-[620px] text-base leading-relaxed text-page-text-muted sm:text-[18px]"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
        >
          Fund a campaign, set a rate per 1,000 views, and let hundreds of clippers post about your brand. You only pay for real, verified views, in naira.
        </motion.p>

        <motion.div
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
        >
          <Link
            href="/signup"
            className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full ps-6 pe-2 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(124,58,237,0.8),inset_0_1px_0_rgba(255,255,255,0.25)] transition-transform active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg,#A855F7,#7C3AED 55%,#5B21B6)" }}
          >
            <span aria-hidden className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 blur-md transition-[left] duration-700 ease-out group-hover:left-[120%]" />
            <span className="relative">Launch a campaign</span>
            <span className="relative grid size-8 place-items-center rounded-full bg-white/20 transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowRightIcon className="size-3.5" />
            </span>
          </Link>
          <a href="#how" className="inline-flex h-12 items-center rounded-full bg-fg/[0.06] px-6 text-[15px] font-semibold text-page-text ring-[0.5px] ring-fg/10 backdrop-blur-md transition-colors ring-inset hover:bg-fg/[0.1]">
            See how it works
          </a>
        </motion.div>

        <motion.ul
          className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-page-text-muted"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          {["Pay only for verified views", "Launch from ₦100,000", "Creators paid in naira"].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-full bg-[#009961]/15 text-money"><CheckIcon className="size-2.5" /></span>
              {t}
            </li>
          ))}
        </motion.ul>
      </div>

      {/* The stage: the real brand campaign page with proof cards floating around it */}
      <div className="relative mx-auto mt-14 max-w-[1080px] [perspective:1600px] sm:mt-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, rotateX: 18, y: 60, scale: 0.96 }}
          animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
          transition={{ duration: 1.3, delay: 0.5, ease: EASE }}
          style={{ rotateX: reduce ? 0 : rotX, rotateY: reduce ? 0 : rotY, transformStyle: "preserve-3d" }}
          className="relative mx-auto max-w-[1000px]"
        >
          <BrandPageMock />
        </motion.div>

        <motion.div style={{ x: near, y: nearY }} className="pointer-events-none absolute -top-16 right-2 hidden md:block xl:-right-10">
          <Float delay={1.3} y={8}>
            <Toast icon={<WalletIcon className="size-4" />} tone="money" title="Payout sent" body={<><b className="font-semibold text-money">₦72,300</b> to @tobi.clips</>} />
          </Float>
        </motion.div>
        <motion.div style={{ x: near }} className="pointer-events-none absolute -bottom-8 right-6 hidden lg:block xl:-right-12">
          <Float delay={1.6} y={-8}>
            <Toast icon={<CheckCircleIcon className="size-4" />} tone="accent" title="Bot check passed" body="98.6% of views are real people" />
          </Float>
        </motion.div>

        {/* Fade the bottom of the stage into the page */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-16 h-16 bg-gradient-to-b from-transparent to-page-bg" />
      </div>
    </section>
  );
}

function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
      <div className="absolute top-[-18%] left-1/2 h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.38),transparent)] blur-2xl motion-safe:animate-[aurora-a_18s_ease-in-out_infinite]" />
      <div className="absolute top-[22%] left-[8%] h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(91,33,182,0.35),transparent)] blur-2xl motion-safe:animate-[aurora-b_22s_ease-in-out_infinite]" />
      <div className="absolute top-[38%] right-[4%] h-[380px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(0,153,97,0.18),transparent)] blur-2xl motion-safe:animate-[aurora-a_26s_ease-in-out_infinite_reverse]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(127,127,127,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(127,127,127,0.09)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,#000,transparent)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
    </div>
  );
}

function Float({ children, delay, y }: { children: React.ReactNode; delay: number; y: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.9, y: 20 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: [0, y, 0] }}
      transition={reduce ? undefined : { opacity: { duration: 0.6, delay }, scale: { duration: 0.6, delay, ease: EASE }, y: { duration: 6, delay, repeat: Infinity, ease: "easeInOut" } }}
    >
      {children}
    </motion.div>
  );
}

function Toast({ icon, title, body, tone }: { icon: React.ReactNode; title: string; body: React.ReactNode; tone: "money" | "accent" }) {
  return (
    <div className="flex w-[248px] items-center gap-3 rounded-[18px] bg-card-bg/85 p-3 text-left shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.08)] ring-[0.5px] ring-fg/10 backdrop-blur-xl ring-inset">
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone === "money" ? "bg-[#009961]/12 text-money" : "bg-accent/15 text-accent-400"}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-page-text">{title}</span>
        <span className="block truncate text-xs text-page-text-muted">{body}</span>
      </span>
    </div>
  );
}

const SHOT_W = 1280; // the page is laid out at a real desktop width, then shrunk to fit
const SHOT_W_NARROW = 820; // on small screens: no sidebar, so the content stays readable
const SHOT_H = 860;

/** The real brand campaign page (sidebar, top bar and CampaignManage) shown inside a browser frame. */
function BrandPageMock() {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = w > 0 && w < 640;
  const base = narrow ? SHOT_W_NARROW : SHOT_W;
  const scale = w ? w / base : 0;
  const campaign = ownedCampaigns[0];

  return (
    <div className="rounded-[22px] bg-[linear-gradient(160deg,rgba(168,85,247,0.6),rgba(127,127,127,0.16)_35%,rgba(127,127,127,0.1)_65%,rgba(0,153,97,0.4))] p-px shadow-[0_60px_120px_-40px_rgba(91,33,182,0.55),0_20px_40px_-20px_rgba(0,0,0,0.35)] sm:rounded-[26px]">
      <div className="overflow-hidden rounded-[21px] bg-page-bg text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] sm:rounded-[25px]">
        {/* Browser bar */}
        <div className="flex items-center gap-3 border-b-[0.5px] border-fg/[0.07] bg-card-bg px-4 py-2.5">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-fg/15" />
            <span className="size-2.5 rounded-full bg-fg/15" />
            <span className="size-2.5 rounded-full bg-fg/15" />
          </span>
          <span className="mx-auto flex min-w-0 items-center gap-1.5 truncate rounded-full bg-fg/[0.05] px-3 py-1 text-[11px] text-page-text-muted">
            <span className="size-1.5 shrink-0 rounded-full bg-[#00b874]" />
            clipwave.ng/brand/campaigns/{campaign.id}
          </span>
          <span className="w-[42px]" />
        </div>

        <div ref={box} className="relative w-full overflow-hidden" style={{ height: scale ? SHOT_H * scale : undefined, aspectRatio: scale ? undefined : `${SHOT_W} / ${SHOT_H}` }}>
          {scale > 0 && (
            <div
              aria-hidden
              inert
              className="pointer-events-none absolute top-0 left-0 flex origin-top-left select-none"
              style={{ width: base, height: SHOT_H, transform: `scale(${scale})` }}
            >
              {!narrow && <MockSidebar />}
              <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-14 shrink-0 items-center px-5">
                  <div className="mx-auto flex w-full max-w-[908px] items-center justify-between">
                    <span className="text-[15px] font-medium text-page-text tracking-display">Campaigns</span>
                    <span className="flex items-center gap-2">
                      <span className="relative grid size-9 place-items-center rounded-full bg-fg/[0.06] text-page-text">
                        <InfoIcon className="size-4" />
                        <span className="absolute top-0.5 right-0.5 size-2 rounded-full bg-accent" />
                      </span>
                      <span className="flex h-9 items-center gap-2 rounded-full bg-fg/[0.06] ps-3.5 pe-1 text-[13px] font-medium text-page-text">
                        {business.name}
                        <span className="size-7 rounded-full" style={{ background: "radial-gradient(60% 60% at 30% 30%, #c084fc, transparent), radial-gradient(70% 70% at 70% 80%, #f472b6, transparent), #7c3aed" }} />
                      </span>
                    </span>
                  </div>
                </header>
                <main className="mx-auto w-full max-w-[908px]">
                  <CampaignManage campaign={campaign} />
                </main>
              </div>
            </div>
          )}
          {/* Soft fade where the page is cut off */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-page-bg" />
        </div>
      </div>
    </div>
  );
}

const MOCK_NAV = [
  { label: "Brand", items: [{ name: "Overview", Icon: HomeIcon }, { name: "Campaigns", Icon: MegaphoneIcon, active: true }, { name: "New campaign", Icon: PlusIcon }, { name: "Review queue", Icon: InboxIcon }] },
  { label: "Money", items: [{ name: "Wallet", Icon: WalletIcon }] },
  { label: "Account", items: [{ name: "Business profile", Icon: BuildingIcon }, { name: "Support", Icon: HelpIcon }] },
];

function MockSidebar() {
  return (
    <aside className="flex w-[271px] shrink-0 flex-col bg-page-bg">
      <div className="flex h-14 items-center gap-2 px-3.5">
        <span className="badge-accent grid size-6 place-items-center rounded-md text-[13px] font-bold text-white">{BRAND_NAME[0]}</span>
        <span className="font-semibold text-page-text tracking-display">{BRAND_NAME}</span>
        <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-accent-700 dark:text-accent-400">Business</span>
      </div>
      <nav className="flex grow flex-col px-3 pb-3">
        {MOCK_NAV.map((g) => (
          <div key={g.label}>
            <div className="mt-4 mb-2 ps-[10px] text-[11px] text-sidebar-section-label tracking-display">{g.label}</div>
            <div className="flex flex-col gap-0.5">
              {g.items.map(({ name, Icon, ...rest }) => {
                const active = "active" in rest;
                return (
                  <span
                    key={name}
                    className={`flex h-8 items-center gap-2.5 rounded-lg px-[10px] text-sm leading-none font-medium tracking-display ${active ? "bg-sidebar-active text-sidebar-text shadow-[inset_0_0_0_0.5px_color-mix(in_oklab,var(--fg)_10%,transparent)]" : "text-sidebar-text-subtle"}`}
                  >
                    <Icon className={`size-5 ${active ? "opacity-100" : "opacity-50"}`} />
                    {name}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-3 pt-1">
        <div className="flex flex-col gap-2 rounded-[12px] bg-fg/[0.04] p-3">
          <span className="text-xs text-page-text-muted">Wallet balance</span>
          <span className="text-lg leading-none font-semibold text-page-text tracking-display">{nairaFull(business.wallet)}</span>
          <span className="bg-accent-gradient mt-1 flex h-8 items-center justify-center rounded-full text-[13px] font-semibold text-white">Add funds</span>
        </div>
      </div>
    </aside>
  );
}
