"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { campaigns, type Campaign } from "@/lib/campaigns";
import { naira, nairaFull, views } from "@/lib/format";
import { thumbBg, OwnerAvatar } from "@/components/campaign-card";
import { CheckIcon, PlatformIcon, VerifiedIcon } from "@/components/icons";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------- shared bits ---------- */

function CountUp({ to, format, duration = 1.1, delay = 0 }: { to: number; format: (n: number) => string; duration?: number; delay?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration, delay, ease, onUpdate: setV });
    return () => c.stop();
  }, [to, duration, delay]);
  return <>{format(v)}</>;
}

function Typewriter({ text, speed = 55 }: { text: string; speed?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => (x >= text.length ? x : x + 1)), speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return (
    <>
      {text.slice(0, n)}
      <span className="ml-px inline-block h-[12px] w-px translate-y-[2px] animate-pulse bg-accent-400" />
    </>
  );
}

function Cursor({ x, y, clicks }: { x: string; y: string; clicks: number }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute z-20"
      initial={false}
      animate={{ left: x, top: y }}
      transition={{ duration: 0.55, ease }}
    >
      <AnimatePresence>
        {clicks > 0 && (
          <motion.span
            key={clicks}
            className="absolute -left-3 -top-3 size-6 rounded-full bg-accent/40"
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>
      <motion.svg key={`c${clicks}`} width="18" height="18" viewBox="0 0 24 24" className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]" animate={{ scale: [1, 0.82, 1] }} transition={{ duration: 0.25 }}>
        <path d="M4 2.5 19.5 12l-6.8 1.6L9.4 20 4 2.5Z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" />
      </motion.svg>
    </motion.div>
  );
}

/** Starts a component's loop only while it is on screen. */
function useLive() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  return { ref, live: inView && !reduce, reduce: !!reduce };
}

const panel = "rounded-[14px] border border-fg/[0.08] bg-card-bg shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]";

/* ---------- 1. Campaign setup ---------- */

type Ev = { at: number; x: string; y: string; click?: boolean };
type Step = { title: string; hint: string; ms: number; evs: Ev[] };

const CONTINUE = { x: "86%", y: "87%" };
const SETUP: Step[] = [
  { title: "Payout model", hint: "How should creators get paid?", ms: 2900, evs: [
    { at: 250, x: "78%", y: "37%" }, { at: 850, x: "78%", y: "37%", click: true },
    { at: 1700, ...CONTINUE }, { at: 2300, ...CONTINUE, click: true } ] },
  { title: "Rate and budget", hint: "Pay only for verified views.", ms: 3100, evs: [
    { at: 250, x: "70%", y: "50%" }, { at: 800, x: "70%", y: "50%", click: true },
    { at: 1900, ...CONTINUE }, { at: 2500, ...CONTINUE, click: true } ] },
  { title: "Platforms", hint: "Where can creators post?", ms: 3100, evs: [
    { at: 250, x: "15%", y: "48%" }, { at: 600, x: "15%", y: "48%", click: true },
    { at: 900, x: "39%", y: "48%" }, { at: 1200, x: "39%", y: "48%", click: true },
    { at: 1500, x: "64%", y: "48%" }, { at: 1800, x: "64%", y: "48%", click: true },
    { at: 2300, ...CONTINUE }, { at: 2700, ...CONTINUE, click: true } ] },
  { title: "The brief", hint: "Tell creators what to make.", ms: 3300, evs: [
    { at: 250, x: "50%", y: "44%" }, { at: 700, x: "50%", y: "44%", click: true },
    { at: 2400, ...CONTINUE }, { at: 2900, ...CONTINUE, click: true } ] },
  { title: "Preview", hint: "This is what creators will see.", ms: 3600, evs: [
    { at: 600, x: "80%", y: "87%" }, { at: 1300, x: "80%", y: "87%", click: true } ] },
];

const PAYOUTS = [["Monthly retainer", "Fixed amount each month"], ["Per 1K views", "Paid on every 1,000 views"], ["Per post", "Flat fee for each video"]] as const;
const PLATFORMS = ["tiktok", "instagram", "youtube", "x"] as const;

export function SetupDemo() {
  const { ref, live, reduce } = useLive();
  const [step, setStep] = useState(reduce ? 4 : 0);
  const [phase, setPhase] = useState(reduce ? 9 : -1);
  const [cursor, setCursor] = useState({ x: "60%", y: "110%" });
  const [clicks, setClicks] = useState(0);

  useEffect(() => {
    if (!live) return;
    const s = SETUP[step];
    setPhase(-1);
    const timers = s.evs.map((e, i) =>
      setTimeout(() => {
        setCursor({ x: e.x, y: e.y });
        if (e.click) setClicks((c) => c + 1);
        setPhase(i);
      }, e.at),
    );
    timers.push(setTimeout(() => setStep((n) => (n + 1) % SETUP.length), s.ms));
    return () => timers.forEach(clearTimeout);
  }, [step, live]);

  const s = SETUP[step];
  const c = campaigns[0];
  const last = step === SETUP.length - 1;

  return (
    <div ref={ref} className={`${panel} absolute inset-x-4 top-1/2 h-[250px] -translate-y-1/2 p-4 sm:inset-x-6`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-page-text-muted">New campaign</span>
        <span className="flex gap-1">
          {SETUP.map((_, i) => (
            <motion.span key={i} className="h-1 rounded-full" animate={{ width: i === step ? 16 : 6, backgroundColor: i <= step ? "#A855F7" : "rgba(128,128,128,0.25)" }} transition={{ duration: 0.3 }} />
          ))}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.3, ease }}
          className="mt-2"
        >
          <p className="text-[14px] font-semibold tracking-[-0.01em]">{s.title}</p>
          <p className="text-[11px] text-page-text-muted">{s.hint}</p>

          {step === 0 && (
            <div className="mt-3 flex flex-col gap-1.5">
              {PAYOUTS.map(([t, d], i) => {
                const on = i === 1 && phase >= 1;
                return (
                  <motion.div key={t} animate={{ borderColor: on ? "#A855F7" : "rgba(128,128,128,0.18)", backgroundColor: on ? "rgba(168,85,247,0.10)" : "rgba(0,0,0,0)" }} className="flex items-center gap-2 rounded-[9px] border px-2.5 py-1.5">
                    <span className={`grid size-3.5 place-items-center rounded-full border ${on ? "border-accent" : "border-fg/25"}`}>
                      {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="size-1.5 rounded-full bg-accent" />}
                    </span>
                    <span className="text-[11.5px] font-medium">{t}</span>
                    <span className="ml-auto truncate text-[10px] text-page-text-muted">{d}</span>
                  </motion.div>
                );
              })}
            </div>
          )}

          {step === 1 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Field label="Rate per 1K views"><span>₦1,500</span></Field>
              <Field label="Total budget" active={phase >= 1}>
                {phase >= 1 ? <CountUp to={5_000_000} format={nairaFull} /> : <span className="text-page-text-muted">₦0</span>}
              </Field>
              <div className="col-span-2 flex items-center justify-between rounded-[9px] bg-fg/[0.05] px-2.5 py-2 text-[11px]">
                <span className="text-page-text-muted">Projected views</span>
                <span className="font-semibold">{phase >= 1 ? <CountUp to={3_333_333} format={(n) => views(Math.round(n))} delay={0.2} /> : "–"}</span>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PLATFORMS.map((p, i) => {
                const on = i < 3 && phase >= [1, 3, 5][i];
                return (
                  <motion.span key={p} animate={{ scale: on ? [1, 1.08, 1] : 1, backgroundColor: on ? "#7C3AED" : "rgba(128,128,128,0.12)", color: on ? "#fff" : "currentColor" }} transition={{ duration: 0.3 }} className="flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium">
                    <PlatformIcon platform={p} className="size-3" /> {p === "x" ? "X" : p[0].toUpperCase() + p.slice(1)}
                    {on && <CheckIcon className="size-3" />}
                  </motion.span>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="mt-3 flex flex-col gap-2">
              <Field label="Name" active={phase >= 1}>{phase >= 1 ? <Typewriter text="Afrobeats Summer Drop" /> : <span className="text-page-text-muted">Name your campaign</span>}</Field>
              <div className="rounded-[9px] border border-fg/[0.12] px-2.5 py-1.5 text-[10.5px] leading-snug text-page-text-muted">
                {phase >= 1 ? <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>Clip the chorus. Show the dance. Tag the artist.</motion.span> : "Describe what you want"}
              </div>
            </div>
          )}

          {step === 4 && <PreviewCard c={c} live={phase >= 1} />}
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-3 right-4 flex gap-1.5">
        <span className="flex h-7 items-center rounded-full px-3 text-[11px] text-page-text-muted">Cancel</span>
        <motion.span layout className={`flex h-7 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-white ${last && phase >= 1 ? "bg-money" : "bg-accent-gradient"}`}>
          {last ? (phase >= 1 ? <><CheckIcon className="size-3" /> Live</> : "Launch campaign") : "Continue"}
        </motion.span>
      </div>

      {!reduce && <Cursor x={cursor.x} y={cursor.y} clicks={clicks} />}
    </div>
  );
}

function Field({ label, active, children }: { label: string; active?: boolean; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-[10px] text-page-text-muted">{label}</p>
      <motion.div animate={{ borderColor: active ? "#A855F7" : "rgba(128,128,128,0.2)" }} className="flex h-8 items-center rounded-[9px] border px-2.5 text-[12px] font-medium tabular-nums">
        {children}
      </motion.div>
    </div>
  );
}

function PreviewCard({ c, live }: { c: Campaign; live: boolean }) {
  return (
    <div className="mt-2.5 flex gap-2.5 rounded-[11px] border border-fg/[0.08] p-2">
      <div className="relative w-[64px] shrink-0 rounded-[8px]" style={{ background: thumbBg(c) }}>
        <AnimatePresence>
          {live && (
            <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute left-1 top-1 rounded-full bg-money px-1.5 text-[8px] font-bold uppercase leading-[14px] text-white">
              Live
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-[10px] font-medium">
          <OwnerAvatar c={c} /> {c.owner.name} <VerifiedIcon className="size-3" />
        </p>
        <p className="mt-1 truncate text-[12px] font-semibold">Afrobeats Summer Drop</p>
        <p className="mt-1 text-[10px] text-page-text-muted">
          <span className="font-semibold text-money">₦1,500</span> / 1K views · {naira(5_000_000)} budget
        </p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-fg/10">
          <motion.div className="h-full bg-accent-gradient" initial={{ width: 0 }} animate={{ width: live ? "6%" : 0 }} transition={{ duration: 0.8 }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Creators posting ---------- */

const CLIPS: { handle: string; caption: string; c: Campaign; v: number }[] = [
  { handle: "@tobi.clips", caption: "wait for the hook", c: campaigns[0], v: 184_200 },
  { handle: "@amaka_edits", caption: "this trailer is crazy", c: campaigns[1], v: 92_400 },
  { handle: "@zainab.ugc", caption: "how I save every week", c: campaigns[2], v: 41_800 },
  { handle: "@dayo_reels", caption: "funniest skit this week", c: campaigns[3], v: 266_000 },
  { handle: "@kingsley.cuts", caption: "that last-minute goal", c: campaigns[4], v: 128_900 },
  { handle: "@chioma.clips", caption: "she said WHAT", c: campaigns[5], v: 310_500 },
];

export function ClipsDemo() {
  const { ref, live, reduce } = useLive();
  const row = [...CLIPS, ...CLIPS];
  return (
    <div ref={ref} className="absolute inset-0 flex items-center overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <motion.div
        className="flex w-max gap-2.5 pl-2.5"
        animate={live ? { x: ["0%", "-50%"] } : undefined}
        transition={{ duration: 26, ease: "linear", repeat: Infinity }}
      >
        {row.map((k, i) => (
          <ClipTile key={i} {...k} live={live || reduce} idx={i % CLIPS.length} />
        ))}
      </motion.div>
    </div>
  );
}

function ClipTile({ handle, caption, c, v, live, idx }: (typeof CLIPS)[number] & { live: boolean; idx: number }) {
  const words = caption.split(" ");
  return (
    <div className="relative h-[230px] w-[130px] shrink-0 overflow-hidden rounded-[16px] text-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)]" style={{ background: thumbBg(c) }}>
      {/* soft moving light so tiles feel like playing video */}
      <motion.div
        className="absolute -inset-10 opacity-60 blur-2xl"
        style={{ background: `radial-gradient(circle at 30% 30%, ${c.thumb[1]}, transparent 60%)` }}
        animate={live ? { x: [0, 30, -10, 0], y: [0, 20, 40, 0] } : undefined}
        transition={{ duration: 7 + idx, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative flex h-full flex-col p-2.5">
        <div className="flex items-center gap-1 text-[9.5px] font-semibold">
          <span className="size-4 rounded-full bg-white/30" /> {handle}
        </div>
        <p className="mt-auto text-center text-[13px] font-extrabold uppercase leading-[1.05] tracking-tight [text-shadow:0_2px_6px_rgba(0,0,0,0.5)]">
          {words.map((w, i) => (
            <span key={i} className={i === words.length - 1 ? "text-[#FDE047]" : ""}>{w} </span>
          ))}
        </p>
        <div className="mt-auto flex items-center justify-between text-[10px] font-semibold">
          <span className="flex items-center gap-1"><PlatformIcon platform={c.platforms[idx % c.platforms.length]} className="size-3" /> {live ? <CountUp to={v} format={(n) => views(Math.round(n))} duration={2.4} delay={idx * 0.2} /> : views(v)}</span>
          <motion.span
            className="flex items-center gap-0.5 rounded-full bg-white/90 px-1.5 py-px text-[9px] font-bold text-[#5B21B6]"
            initial={{ scale: 0, opacity: 0 }}
            animate={live ? { scale: [0, 1.15, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
            transition={{ delay: 1 + idx * 0.35, duration: 0.4 }}
          >
            <CheckIcon className="size-2.5" /> Sent
          </motion.span>
        </div>
        <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/25">
          <motion.div className="h-full bg-white" animate={live ? { width: ["0%", "100%"] } : { width: "40%" }} transition={{ duration: 5 + (idx % 3), repeat: Infinity, ease: "linear" }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Tracking and payouts ---------- */

const DASH_MS = 3600;

export function DashboardDemo() {
  const { ref, live, reduce } = useLive();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setI((n) => (n + 1) % 3), DASH_MS);
    return () => clearInterval(id);
  }, [live]);
  const view = reduce ? 1 : i;
  return (
    <div ref={ref} className="absolute inset-x-4 top-1/2 h-[250px] -translate-y-1/2 sm:inset-x-6">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={view}
          className={`${panel} absolute inset-0 p-4`}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.96 }}
          transition={{ duration: 0.45, ease }}
        >
          {view === 0 && <ActiveCampaigns />}
          {view === 1 && <Spend />}
          {view === 2 && <ViewsChart />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PanelHead({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] font-semibold">{title}</span>
      {right && <span className="text-[10px] text-page-text-muted">{right}</span>}
    </div>
  );
}

function ActiveCampaigns() {
  return (
    <>
      <PanelHead title="Active campaigns" right="Updated just now" />
      <div className="mt-3 flex flex-col gap-2">
        {campaigns.slice(0, 3).map((c, i) => {
          const pct = Math.round((c.paid / c.budget) * 100);
          return (
            <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.1 }} className="rounded-[10px] border border-fg/[0.07] p-2">
              <div className="flex items-center gap-2">
                <span className="size-6 shrink-0 rounded-[6px]" style={{ background: thumbBg(c) }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold">{c.title}</p>
                  <p className="text-[9.5px] text-page-text-muted">{c.creators} creators · {naira(c.paid)} paid</p>
                </div>
                <span className="text-[10px] font-semibold tabular-nums"><CountUp to={pct} format={(n) => `${Math.round(n)}%`} delay={0.2 + i * 0.1} /></span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-fg/10">
                <motion.div className="h-full rounded-full bg-accent-gradient" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.2 + i * 0.1, ease }} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

function Spend() {
  const budget = 8_000_000;
  const parts = [
    { label: "Paid to creators", v: 3_241_500, color: "#009961" },
    { label: "Pending review", v: 832_000, color: "#A855F7" },
    { label: "Fake views removed", v: 145_000, color: "rgba(128,128,128,0.45)" },
  ];
  const used = parts.reduce((a, p) => a + p.v, 0);
  return (
    <>
      <PanelHead title="Spend" right={`of ${nairaFull(budget)}`} />
      <p className="mt-2 text-[24px] font-bold tracking-[-0.02em] tabular-nums"><CountUp to={used} format={nairaFull} /></p>
      <p className="text-[10px] text-page-text-muted">{Math.round((used / budget) * 100)}% of budget used · {nairaFull(budget - used)} left</p>
      <div className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-fg/10">
        {parts.map((p, i) => (
          <motion.span key={p.label} className="h-full" style={{ background: p.color }} initial={{ width: 0 }} animate={{ width: `${(p.v / budget) * 100}%` }} transition={{ duration: 0.9, delay: 0.15 + i * 0.15, ease }} />
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-1.5">
        {parts.map((p, i) => (
          <motion.div key={p.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.12 }} className="flex items-center gap-2 text-[11px]">
            <span className="size-2 rounded-full" style={{ background: p.color }} />
            <span className="text-page-text-muted">{p.label}</span>
            <span className={`ml-auto font-semibold tabular-nums ${i === 0 ? "text-money" : ""}`}>{nairaFull(p.v)}</span>
          </motion.div>
        ))}
      </div>
    </>
  );
}

const PTS = [8, 14, 11, 22, 19, 30, 27, 41, 38, 52, 49, 66];

function ViewsChart() {
  const w = 300, h = 110;
  const max = 70;
  const xy = PTS.map((p, i) => [(i / (PTS.length - 1)) * w, h - (p / max) * h] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <>
      <PanelHead title="Verified views" right="Last 30 days" />
      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-semibold">
        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-accent-400">Views <CountUp to={1_240_000} format={(n) => views(Math.round(n))} /></span>
        <span className="rounded-full bg-money/15 px-2 py-0.5 text-money">+18%</span>
        <span className="rounded-full bg-fg/[0.07] px-2 py-0.5">Creators <CountUp to={412} format={(n) => String(Math.round(n))} /></span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-[130px] w-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id="hiw-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#A855F7" stopOpacity="0.35" />
            <stop offset="1" stopColor="#A855F7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path d={`${line} L${w},${h} L0,${h} Z`} fill="url(#hiw-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.6 }} />
        <motion.path d={line} fill="none" stroke="#A855F7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease }} />
        <motion.circle cx={xy[xy.length - 1][0]} cy={xy[xy.length - 1][1]} r="4" fill="#A855F7" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 1.4, duration: 0.4 }} />
      </svg>
    </>
  );
}

/* ---------- section ---------- */

const CARDS = [
  { title: "Launch a campaign", body: "Pick how creators get paid, set your rate and budget, and write a short brief.", Demo: SetupDemo },
  { title: "Creators post about you", body: "Clippers across Nigeria make videos for your brand and send in the links.", Demo: ClipsDemo },
  { title: "We count, check and pay", body: `Views are tracked, fake ones are removed, and creators are paid in naira automatically.`, Demo: DashboardDemo },
];

export function HowItWorks() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3 md:gap-5">
      {CARDS.map(({ title, body, Demo }, i) => (
        <motion.article
          key={title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: i * 0.1, ease }}
          className="flex flex-col overflow-hidden rounded-[20px] bg-fg/[0.04] md:rounded-[28px]"
        >
          <div className="relative h-[320px] overflow-hidden">
            <Demo />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-page-bg/60 to-transparent" />
          </div>
          <div className="px-6 pb-7 pt-4 text-center">
            <span className="text-[12px] font-semibold text-accent-400">Step {i + 1}</span>
            <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.02em]">{title}</h3>
            <p className="mx-auto mt-2 max-w-[300px] text-[14px] leading-snug text-page-text-muted">{body}</p>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
