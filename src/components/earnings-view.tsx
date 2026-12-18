"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OwnerAvatar } from "@/components/campaign-card";
import { naira } from "@/lib/format";
import { me, payouts, type Payout, type PayoutStage } from "@/lib/me";

const RANGES = [
  { label: "Today", days: 1 },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 12 months", days: 365 },
  { label: "All time", days: Infinity },
] as const;

const sum = (xs: Payout[]) => xs.reduce((t, p) => t + p.amount, 0);
const earnedWithin = (days: number) => sum(payouts.filter((p) => p.daysAgo < days));

const ClockGlyph = () => <svg viewBox="0 0 10 10" fill="currentColor" aria-hidden className="size-5"><path fillRule="evenodd" d="M5 10A5 5 0 1 0 5 0a5 5 0 0 0 0 10m-.5-4.79V2.5h1v2.29L6.96 6.25l-.71.71z" /></svg>;
const CalendarGlyph = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-5"><path d="M8 2a1 1 0 0 1 1 1v1h6V3a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v2a1 1 0 0 1-1 1H5v8a1 1 0 0 0 1 1h4a1 1 0 1 1 0 2H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1V3a1 1 0 0 1 1-1Z" /><path d="M17 14.4a2.6 2.6 0 0 0-.95.15l.6.6a.5.5 0 0 1-.36.85H14a1 1 0 0 1-1-1v-2.3a.5.5 0 0 1 .85-.35l.71.71A4.6 4.6 0 0 1 21.45 15.72a1 1 0 0 1-1.93.55A2.6 2.6 0 0 0 17 14.4Zm-2.52 3.32a1 1 0 0 0-1.93.55A4.6 4.6 0 0 0 19.44 20.94l.71.7a.5.5 0 0 0 .85-.35V19a1 1 0 0 0-1-1h-2.3a.5.5 0 0 0-.35.85l.6.6a2.6 2.6 0 0 1-3.47-1.73Z" /></svg>;
const CoinGlyph = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-5"><path fillRule="evenodd" d="M2 12a10 10 0 1 1 20 0 10 10 0 0 1-20 0Zm6.5-5h5.25a3 3 0 0 1 0 6H10.5v1.5h3.25a1 1 0 1 1 0 2H10.5V18a1 1 0 1 1-2 0v-1.5H8a1 1 0 1 1 0-2h.5V13H8a1 1 0 1 1 0-2h.5V8a1 1 0 0 1 1-1Zm2 4h3.25a1 1 0 1 0 0-2H10.5v2Z" /></svg>;
const WalletGlyph = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-5"><path d="M10 7a1 1 0 0 0 0 2h4a1 1 0 1 0 0-2z" /><path fillRule="evenodd" d="M4 10.39V6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4.39c1.06 0 2 .86 2 2V17a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-4.61c0-1.14.94-2 2-2M6 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4.95l-5.37 1.79a2 2 0 0 1-1.26 0L6 10.95z" /></svg>;
const BagGlyph = () => <svg viewBox="0 0 18 20" fill="currentColor" aria-hidden className="size-5"><path d="M.85 17.03A5.4 5.4 0 0 1 0 14c.45-3.15 2.52-5.49 4.75-7.75h8.6C15.44 8.47 17.55 10.82 18 14c0 1.18-.29 2.19-.85 3.03-.55.83-1.33 1.44-2.2 1.87C13.25 19.76 11.06 20 9 20s-4.25-.25-5.95-1.1c-.87-.43-1.65-1.04-2.2-1.87M12.9 3.13c.42-1.12-.01-2.42-1.15-2.76A9.7 9.7 0 0 0 9 0c-.98 0-1.9.12-2.75.37C5.1.71 4.68 2.01 5.1 3.13l.6 1.6-.03.02h6.66l-.03-.01z" /></svg>;

const STATS = [
  { label: "Today", value: earnedWithin(1), Icon: ClockGlyph, tint: "bg-[rgba(45,212,191,0.08)] text-[#2DD4BF]" },
  { label: "This week", value: earnedWithin(7), Icon: CalendarGlyph, tint: "bg-[rgba(96,165,250,0.08)] text-[#60A5FA]" },
  { label: "This month", value: earnedWithin(30), Icon: CoinGlyph, tint: "bg-[rgba(167,139,250,0.10)] text-[#A78BFA]" },
  { label: "Balance", value: me.balance, Icon: WalletGlyph, tint: "bg-fg/[0.06] text-page-text" },
];

const STAGES: { stage: PayoutStage; title: string; totalLabel: string; empty: [string, string]; Icon: () => React.ReactElement }[] = [
  { stage: "queued", title: "Queued", totalLabel: "Still accumulating", empty: ["Nothing queued yet", "Retainer cycles and clips still earning views will show up here."], Icon: CalendarGlyph },
  { stage: "arriving", title: "Arriving", totalLabel: "Total", empty: ["No payouts on the way", "Approved payouts clearing their hold will show up here."], Icon: ClockGlyph },
  { stage: "received", title: "Received", totalLabel: "Total", empty: ["No payouts received yet", "Payouts land in your bank account once they clear."], Icon: BagGlyph },
];

export function EarningsView() {
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[4]);
  const [open, setOpen] = useState<Record<PayoutStage, boolean>>({ queued: false, arriving: false, received: false });
  const inRange = payouts.filter((p) => p.daysAgo < range.days);
  // The timeline line fills down to the last stage that has anything in it
  const reachedUpTo = Math.max(0, ...STAGES.map((s, i) => (inRange.some((p) => p.stage === s.stage) ? i : 0)));

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-5">
      <section className="@container relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-fg/[0.03] p-4">
        <div className="flex w-full flex-col gap-3">
          <span className="text-sm font-medium text-page-text tracking-display">Lifetime earned</span>
          <div className="flex items-center gap-4">
            <span className="flex-1 text-[32px] font-medium leading-none text-page-text tracking-display">{naira(me.lifetimeEarned)}</span>
            <Link
              href="/finance"
              aria-disabled={me.balance <= 0}
              className={`inline-flex h-7 shrink-0 items-center rounded-full bg-fg/[0.06] px-3 text-sm font-medium leading-none text-page-text transition-[background,transform] hover:bg-fg/10 active:scale-[0.98] ${me.balance <= 0 ? "pointer-events-none opacity-40" : ""}`}
            >
              Withdraw
            </Link>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 @[640px]:grid-cols-4">
          {STATS.map(({ label, value, Icon, tint }) => (
            <div key={label} className="flex h-[61px] items-center gap-3 overflow-hidden rounded-2xl bg-fg/[0.04] pe-3">
              <div className={`flex h-[61px] w-[60px] shrink-0 items-center justify-center rounded-e-full ${tint}`}><Icon /></div>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <span className="truncate text-sm font-medium text-page-text tracking-display">{naira(value)}</span>
                <span className="truncate text-xs text-page-text-muted tracking-display">{label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-end">
        <RangePicker value={range} onChange={setRange} />
      </div>

      <div className="relative ps-7">
        <div aria-hidden className="absolute start-[5px] top-1 bottom-3 w-0.5 overflow-hidden rounded-full bg-fg/10">
          <div className="absolute inset-x-0 top-0 rounded-full bg-page-text transition-[height] duration-500" style={{ height: `${(reachedUpTo / (STAGES.length - 1)) * 100}%` }} />
        </div>
        <div className="flex flex-col gap-8">
          {STAGES.map(({ stage, title, totalLabel, empty, Icon }, i) => {
            const items = inRange.filter((p) => p.stage === stage);
            const isOpen = open[stage];
            return (
              <div key={stage} className="relative flex flex-col">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen((o) => ({ ...o, [stage]: !o[stage] }))}
                  className="relative flex w-full cursor-pointer items-baseline justify-between gap-2 text-start"
                >
                  <span
                    aria-hidden
                    data-reached={i <= reachedUpTo || undefined}
                    className="absolute -start-[27px] top-1 size-2.5 rounded-full bg-neutral-600 ring-4 ring-page-bg transition-colors duration-300 data-[reached]:bg-page-text"
                  />
                  <span className="flex items-center gap-1.5 text-[15px] font-medium text-page-text tracking-display">
                    {title}
                    <span className="font-normal text-page-text-muted">({items.length})</span>
                    <svg viewBox="0 0 12 12" fill="none" aria-hidden className={`size-3 text-page-text-muted transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`}>
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" d="m3 4.5 3 3 3-3" />
                    </svg>
                  </span>
                  <span className="pe-3.5 text-[15px] font-medium text-page-text tracking-display">
                    <span className="font-normal text-page-text-muted">{totalLabel}: </span>
                    <span className={sum(items) > 0 ? "text-money" : ""}>{naira(sum(items))}</span>
                  </span>
                </button>
                <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <div className="max-h-[min(420px,55dvh)] overflow-y-auto overscroll-contain pt-3 pb-0.5">
                      {items.length === 0 ? (
                        <EmptyState title={empty[0]} text={empty[1]} Icon={Icon} />
                      ) : (
                        <ul className="flex flex-col gap-1 rounded-2xl border border-fg/[0.03] bg-card-bg p-1.5">
                          {items.map((p) => (
                            <li key={p.id} className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-fg/[0.03]">
                              <OwnerAvatar c={p.campaign} />
                              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="truncate text-sm font-medium text-page-text tracking-display">{p.campaign.title}</span>
                                <span className="truncate text-xs text-page-text-muted">{p.label}{p.eta ? ` · ${p.eta}` : ""}</span>
                              </div>
                              <div className="flex shrink-0 flex-col items-end gap-0.5">
                                <span className={`text-sm font-medium tracking-display ${p.amount > 0 ? "text-money" : "text-page-text-muted"}`}>{naira(p.amount)}</span>
                                <span className="text-xs text-page-text-muted">{p.daysAgo === 0 ? "Today" : `${p.daysAgo}d ago`}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ title, text, Icon }: { title: string; text: string; Icon: () => React.ReactElement }) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-3 rounded-2xl border border-fg/[0.03] bg-card-bg p-5">
      <div
        className="flex size-10 items-center justify-center rounded-full border border-white/10 text-white"
        style={{ background: "linear-gradient(135deg,#A855F7,#7C3AED 55%,#5B21B6)", boxShadow: "0 0 0 2px var(--page-bg), inset 0 0.5px 2px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.36)" }}
      >
        <Icon />
      </div>
      <div className="flex max-w-[520px] flex-col items-center gap-1 px-5 text-center">
        <h2 className="text-sm font-medium text-page-text tracking-display">{title}</h2>
        <p className="text-xs text-page-text-muted tracking-display">{text}</p>
      </div>
    </div>
  );
}

function RangePicker({ value, onChange }: { value: (typeof RANGES)[number]; onChange: (r: (typeof RANGES)[number]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm leading-[1.2] text-page-text tracking-display transition-colors bg-fg/[0.06] hover:bg-fg/[0.08]"
      >
        <svg viewBox="0 0 12 13" fill="currentColor" aria-hidden className="size-4 shrink-0"><path fillRule="evenodd" d="M3.33 0c.37 0 .67.3.67.67v.66h4V.67a.67.67 0 0 1 1.33 0v.66H10a2 2 0 0 1 2 2v7.34a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3.33a2 2 0 0 1 2-2h.67V.67c0-.37.3-.67.66-.67m-2 6v4.67c0 .36.3.66.67.66h8c.37 0 .67-.3.67-.66V6z" /></svg>
        {/* Invisible longest label keeps the pill from changing width */}
        <span className="grid justify-items-start whitespace-nowrap">
          <span aria-hidden className="invisible col-start-1 row-start-1">Last 12 months</span>
          <span className="col-start-1 row-start-1">{value.label}</span>
        </span>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`size-4 shrink-0 text-page-text-muted transition-transform duration-200 ${open ? "-rotate-180" : ""}`}>
          <path fillRule="evenodd" d="M3.3 8.3a1 1 0 0 1 1.4 0l6.6 6.58a1 1 0 0 0 1.4 0l6.6-6.58a1 1 0 1 1 1.4 1.4l-6.58 6.6a3 3 0 0 1-4.24 0L3.3 9.7a1 1 0 0 1 0-1.4Z" />
        </svg>
      </button>
      {open && (
        <ul role="listbox" className="absolute end-0 top-11 z-40 w-[180px] rounded-xl border border-fg/[0.06] bg-menu-bg p-1 shadow-[0_4px_12px_rgba(0,0,0,0.12)]">
          {RANGES.map((r) => (
            <li key={r.label}>
              <button
                role="option"
                aria-selected={r.label === value.label}
                onClick={() => { onChange(r); setOpen(false); }}
                className="flex h-8 w-full items-center justify-between rounded-[6px] px-2.5 text-sm text-page-text hover:bg-fg/[0.06]"
              >
                {r.label}
                {r.label === value.label && (
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5 text-accent"><path d="m3.5 8.5 3 3 6-7" /></svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
