"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { Campaign, Rate } from "@/lib/campaigns";
import { naira, nairaFull, views as fmtViews } from "@/lib/format";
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

// Same fill as the campaign page's budget bar
const FILL = {
  background: "linear-gradient(#00b874 0%, #009961 100%)",
  boxShadow: "0 4px 4px rgba(0,0,0,0.04), 0 1.5px 2.5px rgba(0,0,0,0.07), inset 0 0 0 1px rgba(255,255,255,0.3)",
};
const THUMB = 26; // px, matches the native thumb so the custom one sits exactly where the input thinks it is
const at = (t: number) => `calc(${t * 100}% + ${(0.5 - t) * THUMB}px)`;
const TICKS = [1_000, 10_000, 100_000, 1_000_000, 2_000_000];

export function EarningsCalculator({ campaigns: featured }: { campaigns: Campaign[] }) {
  const [pick, setPick] = useState<Campaign>(featured[0]);
  const [v, setV] = useState(120_000);
  const reduce = useReducedMotion();
  const rate = perK(pick.rate);
  const earned = Math.round((v / 1000) * rate);
  const t = toT(v);

  // The total glides to each new value instead of jumping
  const spring = useSpring(earned, { stiffness: 120, damping: 22, mass: 0.6 });
  const shown = useTransform(spring, (n) => nairaFull(n));
  useEffect(() => { if (reduce) spring.jump(earned); else spring.set(earned); }, [earned, reduce, spring]);

  return (
    <div className="relative mx-auto w-full max-w-[680px] rounded-[30px] bg-[linear-gradient(160deg,rgba(168,85,247,0.55),rgba(168,85,247,0.08)_30%,rgba(127,127,127,0.12)_60%,rgba(0,153,97,0.45))] p-px shadow-[0_40px_90px_-40px_rgba(91,33,182,0.45),0_12px_30px_-18px_rgba(0,0,0,0.25)]">
      <div className="relative overflow-hidden rounded-[29px] bg-card-bg p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] sm:p-8">
        <div aria-hidden className="bg-accent-gradient pointer-events-none absolute -top-28 -right-20 size-64 rounded-full opacity-25 blur-[80px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 size-72 rounded-full bg-[#009961] opacity-[0.12] blur-[90px]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(127,127,127,0.13)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_top_right,#000,transparent_60%)]" />

        {/* Campaign picker: a segmented control with a sliding highlight */}
        <div className="relative flex items-center justify-between gap-3">
          <p className="text-[13px] font-medium tracking-display text-page-text-muted">Pick a live campaign</p>
          <span className="flex items-center gap-1.5 text-xs font-medium text-money">
            <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00b874] opacity-60 motion-reduce:animate-none" /><span className="relative size-1.5 rounded-full bg-[#00b874]" /></span>
            Live now
          </span>
        </div>
        <LayoutGroup id="calc-picker">
          <div role="radiogroup" aria-label="Campaign" className="scrollbar-hide relative -mx-5 mt-3 overflow-x-auto px-5 sm:-mx-8 sm:px-8">
            <div className="inline-flex gap-1 rounded-full bg-fg/[0.045] p-1 ring-[0.5px] ring-fg/[0.06] ring-inset">
              {featured.map((c) => {
                const on = pick.id === c.id;
                return (
                  <button
                    key={c.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPick(c)}
                    className={`relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full pr-4 pl-1.5 text-sm font-medium tracking-display transition-colors duration-200 ${on ? "text-page-text" : "text-page-text-muted hover:text-page-text"}`}
                  >
                    {on && (
                      <motion.span
                        layoutId="calc-pill"
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_16px_-6px_rgba(91,33,182,0.35)] ring-[0.5px] ring-accent/40 dark:bg-white/[0.09] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_20px_-8px_rgba(0,0,0,0.6)]"
                      />
                    )}
                    <span className="relative flex"><OwnerAvatar c={c} /></span>
                    <span className="relative whitespace-nowrap">{c.owner.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </LayoutGroup>

        {/* Chosen campaign */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={pick.id}
            initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? undefined : { opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-4 flex items-center gap-3.5 rounded-[18px] bg-fg/[0.03] p-3 ring-[0.5px] ring-fg/[0.07] ring-inset"
          >
            <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-[10px] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.5)]" style={{ background: thumbBg(pick) }}>
              <span className="absolute inset-0 rounded-[10px] ring-1 ring-white/15 ring-inset" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold tracking-display text-page-text">{pick.title}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-page-text-muted">
                <span className="rounded-full bg-[#009961]/10 px-2 py-0.5 font-semibold text-money">{rateText(pick.rate)} / 1K views</span>
                <span>{pick.creators.toLocaleString("en-NG")} creators clipping</span>
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Views slider */}
        <div className="relative mt-7">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="views" className="text-[13px] font-medium tracking-display text-page-text-muted">If your clip gets</label>
            <span className="text-xl font-semibold tracking-display text-page-text tabular-nums">
              {fmtViews(v)} <span className="text-sm font-medium text-page-text-muted">views</span>
            </span>
          </div>
          <div className="relative mt-3 flex h-10 items-center">
            <input
              id="views"
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={t}
              aria-valuetext={`${fmtViews(v)} views`}
              onChange={(e) => setV(toViews(Number(e.target.value)))}
              className="peer absolute inset-0 z-10 m-0 w-full cursor-pointer appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:size-[26px] [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-[26px] [&::-webkit-slider-thumb]:appearance-none"
            />
            <div className="relative h-2.5 w-full rounded-full bg-fg/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]">
              <div className="absolute inset-y-0 start-0 rounded-full" style={{ ...FILL, width: at(t), minWidth: 10 }} />
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.06),0_0_0_6px_rgba(0,153,97,0.14)] transition-shadow peer-focus-visible:shadow-[0_2px_6px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.06),0_0_0_7px_rgba(0,153,97,0.35)] peer-active:shadow-[0_2px_6px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.06),0_0_0_9px_rgba(0,153,97,0.2)]"
              style={{ left: at(t), width: THUMB, height: THUMB }}
            >
              <span className="size-2 rounded-full" style={FILL} />
            </span>
          </div>
          <div className="relative mt-1 h-5 text-[11px] font-medium text-page-text-muted tabular-nums">
            {TICKS.map((n, i) => (
              <button
                key={n}
                type="button"
                onClick={() => setV(n)}
                className={`absolute top-0 cursor-pointer transition-colors hover:text-page-text ${i === 3 ? "max-sm:hidden " : ""}${i === 0 ? "" : i === TICKS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"} ${v >= n ? "text-page-text/80" : ""}`}
                style={{ left: i === 0 ? 0 : i === TICKS.length - 1 ? "100%" : at(toT(n)) }}
              >
                {fmtViews(n).replace(".0", "")}
              </button>
            ))}
          </div>
        </div>

        {/* Result */}
        <div className="relative mt-6 rounded-[20px] bg-[linear-gradient(180deg,rgba(0,153,97,0)_0%,rgba(0,153,97,0.07)_100%)] p-4 ring-[0.5px] ring-[#009961]/20 ring-inset sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <p className="text-[13px] font-medium tracking-display text-page-text-muted">You could earn</p>
              <motion.p className="mt-1.5 text-[44px] leading-none font-bold tracking-[-0.035em] text-money tabular-nums sm:text-[60px]" aria-live="polite">
                {shown}
              </motion.p>
              <p className="mt-2.5 text-xs text-page-text-muted tabular-nums">
                {fmtViews(v)} views <span className="opacity-60">×</span> {naira(rate)} per 1K
              </p>
            </div>
            <p className="max-w-[220px] text-xs leading-relaxed text-page-text-muted">Estimate only. Each campaign caps what one clip can earn, and only approved views count.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
