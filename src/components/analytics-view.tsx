"use client";

import { useEffect, useMemo, useState, type PointerEvent } from "react";
import type { Platform } from "@/lib/campaigns";
import { naira, views as fmtViews } from "@/lib/format";
import { dailySeries, me, type Metric } from "@/lib/me";
import { CalendarIcon, CheckCircleIcon, ChevronDownIcon, EyeIcon, FilmIcon, PlatformIcon, WalletIcon } from "@/components/icons";
import { tone, type Tone } from "@/components/stat-tile";

const PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube", "x", "facebook"];
const RANGES = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 3 months", days: 90 },
];

type Tile = "views" | "earned" | "submissions" | "approved";
const TILES: { id: Tile; label: string; t: Tone; Icon: (p: { className?: string }) => React.ReactElement }[] = [
  { id: "views", label: "Views", t: "accent", Icon: EyeIcon },
  { id: "earned", label: "Earned", t: "money", Icon: WalletIcon },
  { id: "submissions", label: "Submissions", t: "blue", Icon: FilmIcon },
  { id: "approved", label: "Approved", t: "teal", Icon: CheckCircleIcon },
];

export function AnalyticsView() {
  const [platforms, setPlatforms] = useState<Set<Platform>>(new Set(PLATFORMS));
  const [range, setRange] = useState(1);
  const [tile, setTile] = useState<Tile>("views");
  const [metric, setMetric] = useState<Metric>("views");
  const [mode, setMode] = useState<"cumulative" | "daily">("cumulative");
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const days = RANGES[range].days;
  const share = platforms.size / PLATFORMS.length;

  const series = useMemo(() => {
    const base = tile === "views" ? dailySeries(metric)
      : tile === "earned" ? dailySeries("views").map((v) => Math.round(v * 1.3))
      : tile === "submissions" ? dailySeries("comments").map((v) => Math.round(v / 40))
      : dailySeries("comments").map((v) => Math.round(v / 55));
    let full = Array.from({ length: days + 1 }, (_, i) => base[(i * 31) / (days + 1) | 0] ?? 0);
    // Make the period total match the tile, so the headline and tile agree.
    if (tile !== "views" || metric === "views") {
      const target = { views: me.views, earned: me.lifetimeEarned, submissions: me.submissions, approved: me.approved }[tile] * share;
      const sum = full.reduce((a, b) => a + b, 0) || 1;
      full = full.map((v) => v * (target / sum));
      const rounded = full.map(Math.floor);
      rounded[rounded.length - 1] += Math.round(target) - rounded.reduce((a, b) => a + b, 0);
      full = rounded;
    } else {
      full = full.map((v) => Math.round(v * share));
    }
    if (mode === "daily") return full;
    let sum = 0;
    return full.map((v) => (sum += v));
  }, [tile, metric, mode, days, share]);

  const totals: Record<Tile, string> = {
    views: fmtViews(Math.round(me.views * share)),
    earned: naira(Math.round(me.lifetimeEarned * share)),
    submissions: String(Math.round(me.submissions * share)),
    approved: String(Math.round(me.approved * share)),
  };
  const total = series.reduce((a, b) => (mode === "daily" ? a + b : b), 0);
  const fmt = (n: number) => (tile === "earned" ? naira(n) : fmtViews(n));
  const heading = tile === "views" ? metric[0].toUpperCase() + metric.slice(1) : TILES.find((t) => t.id === tile)!.label;

  const toggle = (p: Platform) =>
    setPlatforms((s) => {
      const n = new Set(s);
      if (n.has(p) && n.size > 1) n.delete(p);
      else n.add(p);
      return n;
    });

  return (
    <div className="flex flex-col gap-4 px-4 py-4 tracking-display sm:px-5 md:px-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex h-9 items-stretch overflow-hidden rounded-full bg-fg/[0.06]">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              aria-label={p}
              aria-pressed={platforms.has(p)}
              onClick={() => toggle(p)}
              className={`flex h-full w-10 items-center justify-center text-page-text transition-opacity duration-200 ${platforms.has(p) ? "opacity-100" : "opacity-30 hover:opacity-60"}`}
            >
              <PlatformIcon platform={p} className="size-4" />
            </button>
          ))}
        </div>
        <button
          onClick={() => setRange((r) => (r + 1) % RANGES.length)}
          className="ms-auto inline-flex h-9 items-center gap-2 rounded-full bg-fg/[0.06] px-3.5 text-sm text-page-text transition-colors hover:bg-fg/[0.08] md:ms-0"
        >
          <CalendarIcon className="size-4" />
          <span className="grid justify-items-start whitespace-nowrap">
            <span aria-hidden className="invisible col-start-1 row-start-1">Last 3 months</span>
            <span className="col-start-1 row-start-1">{RANGES[range].label}</span>
          </span>
          <ChevronDownIcon className="size-4 text-page-text-muted" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {TILES.map(({ id, label, t, Icon }) => {
          const on = tile === id;
          const c = tone[t];
          return (
            <button
              key={id}
              aria-pressed={on}
              onClick={() => setTile(id)}
              className="surface group relative h-20 overflow-hidden rounded-2xl text-start md:h-16"
            >
              <span aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0 group-hover:opacity-50"}`} style={{ background: `radial-gradient(100% 100% at 50% 100%, ${c.glow} 0%, transparent 100%)` }} />
              <div className="relative z-10 flex h-full items-center gap-4 pe-3">
                <div className={`flex h-full w-14 shrink-0 items-center justify-center rounded-s-2xl rounded-e-full transition-[opacity,filter] duration-200 ${on ? "" : "opacity-45 grayscale group-hover:opacity-70"}`} style={{ background: c.bg, color: c.fg }}>
                  <Icon className="size-7" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className={`truncate text-lg font-semibold leading-none transition-colors ${on ? "text-page-text" : "text-page-text/55 group-hover:text-page-text/80"}`}>{totals[id]}</span>
                  <span className={`text-xs leading-none ${on ? "text-page-text/70" : "text-page-text-muted"}`}>{label}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-fg/[0.04]">
        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <span className="text-[28px] font-semibold leading-none text-page-text sm:text-[36px]">
              {fmt(total)} <span className="font-normal text-page-text-muted">{heading}</span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {tile === "views" && (
                <Segments value={metric} onChange={setMetric} options={[["views", "Views"], ["likes", "Likes"], ["comments", "Comments"], ["shares", "Shares"]]} />
              )}
              <Segments value={mode} onChange={setMode} options={[["cumulative", "Cumulative"], ["daily", "Daily"]]} />
            </div>
          </div>
          <AreaChart data={series} color={tone[TILES.find((t) => t.id === tile)!.t].fg} today={today} days={days} fmt={fmt} seriesLabel={heading} />
        </div>
      </div>
    </div>
  );
}

function Segments<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div role="tablist" className="inline-flex rounded-[14px] bg-fg/[0.06] p-0.5">
      {options.map(([v, label]) => (
        <button
          key={v}
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className={`h-8 rounded-[12px] px-3 text-[13px] font-medium transition-colors ${value === v ? "bg-segment-thumb text-page-text shadow-[0_2px_4px_rgba(0,0,0,0.06)]" : "text-page-text-muted hover:text-page-text"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function AreaChart({ data, color, today, days, fmt, seriesLabel }: { data: number[]; color: string; today: Date | null; days: number; fmt: (n: number) => string; seriesLabel: string }) {
  const W = 800, H = 220;
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data, 1));
  const last = data.length - 1;
  const xPct = (i: number) => (i / last) * 100;
  const yPct = (v: number) => (1 - v / max) * 100;
  const pts = data.map((v, i) => [(i / last) * W, H - (v / max) * H] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const dateAt = (daysAgo: number) => {
    if (!today) return "";
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toLocaleDateString("en-NG", { month: "short", day: "numeric" });
  };
  const label = (k: number) => dateAt(Math.round(days * (1 - k)));
  const pointDate = (i: number) => dateAt(Math.round(((last - i) / last) * days));

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHover(Math.round(k * last));
  };
  const hovering = hover !== null;
  const hx = hovering ? xPct(hover) : 0;

  return (
    <div className="relative flex h-[260px] items-stretch">
      <div className="relative w-12 shrink-0">
        {ticks.map((t) => (
          <span key={t} className="absolute right-1.5 -translate-y-1/2 text-[11px] leading-none text-page-text-muted" style={{ top: `${12 + (1 - t) * H}px` }}>
            {fmt(Math.round(max * t))}
          </span>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        {/* plot area: 12px from the top, 40px from the right, 220px tall */}
        <div
          className="absolute inset-x-0 top-3 right-10 h-[220px] touch-pan-y"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.18} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={area} fill="url(#area-fill)" />
            <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {hovering && (
            <>
              <div className="pointer-events-none absolute inset-y-0 border-l border-page-text opacity-40" style={{ left: `${hx}%` }} />
              <span
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-page-bg"
                style={{ left: `${hx}%`, top: `${yPct(data[hover])}%`, background: color }}
              />
              <div
                className="pointer-events-none absolute top-0 z-10 w-[220px] rounded-xl bg-card-bg px-3.5 py-3 shadow-[0_4px_16px_rgba(0,0,0,0.35)]"
                style={hx > 60 ? { right: `calc(${100 - hx}% + 20px)` } : { left: `calc(${hx}% + 20px)` }}
              >
                <p className="text-[13px] font-medium text-page-text-muted">{pointDate(hover)}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[13px]">
                  <span className="size-1.5 rounded-full" style={{ background: color }} />
                  <span className="text-page-text-muted">{seriesLabel}</span>
                  <span className="ms-auto font-medium text-page-text tabular-nums">{fmt(data[hover])}</span>
                </p>
              </div>
            </>
          )}
        </div>

        <div className="pointer-events-none absolute top-3 bottom-7 right-10 border-l border-page-text opacity-20" />
        <div className="pointer-events-none absolute bottom-1 left-0 right-10 h-5">
          {[0, 0.2, 0.4, 0.6, 0.8].map((k, i) =>
            hovering ? (
              <span key={k} className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-page-text-muted/60" style={{ left: `${k * 100}%` }} />
            ) : (
              <span key={k} className="absolute top-1/2 whitespace-nowrap text-[11px] leading-none text-page-text-muted" style={{ left: `${k * 100}%`, transform: `translate(${i ? "-50%" : "0"}, -50%)` }}>
                {label(k)}
              </span>
            ),
          )}
          {hovering && hover !== last && today && (
            <span className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg/[0.12] px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-page-text" style={{ left: `${hx}%` }}>
              {pointDate(hover)}
            </span>
          )}
          {today && (
            <span className="absolute top-1/2 left-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg/10 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-page-text">
              {label(1)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function niceMax(v: number) {
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
