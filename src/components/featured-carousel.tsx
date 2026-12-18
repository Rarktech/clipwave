"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { campaigns, type Campaign } from "@/lib/campaigns";
import { naira } from "@/lib/format";
import { OwnerRow, rateText, thumbBg } from "@/components/campaign-card";
import { PlatformIcon, StackIcon } from "@/components/icons";

const INTERVAL = 6000;

export function FeaturedCarousel({ items }: { items: Campaign[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % n), INTERVAL);
    return () => clearTimeout(t);
  }, [index, n, paused]);

  const go = (i: number) => setIndex(((i % n) + n) % n);

  // Swipe / drag: horizontal pointer drags change slide, vertical scroll still works (touch-pan-y)
  const drag = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - d.y)) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      className="@container relative h-[340px] w-full touch-pan-y select-none overflow-hidden pt-2 md:h-(--hero-h)"
      style={{ "--hero-h": "calc(min(471px, max(160px, 100svh - 196px)) + 8px)" } as React.CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      aria-roledescription="carousel"
    >
      {/* Track: active slide is full width minus 2×pad; neighbours peek in. Phones: 22px pad, 10px gap */}
      <div
        className="flex h-full transition-transform duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] [--gap:16px] [--pad:40px] max-md:[--gap:10px] max-md:[--pad:22px]"
        style={{
          gap: "var(--gap)",
          paddingInline: "var(--pad)",
          transform: `translateX(calc(${-index} * (100% - 2 * var(--pad) + var(--gap))))`,
        }}
      >
        {items.map((c, i) => (
          <Slide key={c.id} c={c} active={i === index} onFocus={() => go(i)} />
        ))}
      </div>

      <span className="absolute end-[72px] top-[40px] z-10 flex items-center gap-1 rounded-full bg-white p-2 max-md:hidden @max-[700px]:end-14 @max-[700px]:top-6">
        {items.map((c, i) => (
          <button
            key={c.id}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className={`relative h-1.5 overflow-clip rounded-full bg-[#d1d1d1] transition-[width] duration-300 ${i === index ? "w-[31px]" : "w-1.5"}`}
          >
            {i === index && (
              <span
                key={`${index}-${paused}`}
                className="absolute inset-0 origin-left rounded-full bg-accent"
                style={{ animation: paused ? "none" : `carousel-progress ${INTERVAL}ms linear forwards`, transform: paused ? "scaleX(1)" : undefined }}
              />
            )}
          </button>
        ))}
      </span>
    </div>
  );
}

function Slide({ c, active, onFocus }: { c: Campaign; active: boolean; onFocus: () => void }) {
  return (
    <div
      aria-hidden={!active}
      onClick={active ? undefined : onFocus}
      className={`relative h-full w-full shrink-0 basis-full overflow-clip rounded-[24px] border border-white/10 max-md:rounded-[20px] transition-opacity duration-500 ${active ? "opacity-100" : "cursor-pointer opacity-60"}`}
    >
      {/* Blurred thumbnail background with side colour fades */}
      <div className="absolute inset-0 scale-125 blur-[60px]" style={{ background: thumbBg(c) }} />
      <div className="absolute inset-y-0 start-0 w-[43%]" style={{ background: `linear-gradient(90deg, ${c.thumb[0]}, transparent)` }} />
      <div className="absolute inset-y-0 end-0 w-[43%]" style={{ background: `linear-gradient(270deg, ${c.thumb[1]}88, transparent)` }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(62.5% 130% at 0% 100%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 28%, rgba(0,0,0,0) 72%)" }} />

      <MobileSlide c={c} active={active} />

      <div className="absolute inset-0 flex items-end justify-between gap-4 p-8 max-md:hidden @max-[700px]:flex-col @max-[700px]:items-start @max-[700px]:justify-end @max-[700px]:gap-3 @max-[700px]:p-5 [@media(max-height:500px)]:p-5">
        <div className="flex min-w-0 flex-col gap-4 @max-[700px]:gap-2.5 [@media(max-height:500px)]:gap-2">
          <OwnerRow c={c} light />
          <span className="max-w-[374px] text-[26px] font-semibold leading-[1.3] text-white tracking-display line-clamp-2 @max-[700px]:max-w-full @max-[700px]:text-xl [@media(max-height:500px)]:text-xl">{c.title}</span>
          <span className="flex flex-wrap items-center gap-2 text-sm leading-[1.2] text-white/70 @max-[420px]:text-xs">
            <span className="font-medium text-white">{c.category}</span>
            <span aria-hidden>·</span>
            <span><span className="font-medium text-white">{rateText(c.rate)}</span>/1K views</span>
            <span aria-hidden>·</span>
            <span className="font-medium text-white">{naira(c.budget)}</span>
          </span>
        </div>
        <Link
          href={`/campaigns/${c.id}`}
          tabIndex={active ? 0 : -1}
          draggable={false}
          className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] @max-[420px]:hidden"
        >
          View campaign
        </Link>
      </div>
    </div>
  );
}

/* Phones: artwork on top, details below (owner, title + View, pills) */
function MobileSlide({ c, active }: { c: Campaign; active: boolean }) {
  const ownerCount = campaigns.filter((x) => x.owner.name === c.owner.name).length;
  const pill = "flex h-7 shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 text-xs font-semibold text-white";
  return (
    <div className="absolute inset-0 flex flex-col md:hidden">
      <div className="relative min-h-0 flex-1" style={{ background: thumbBg(c) }}>
        <div className="absolute inset-0 bg-[radial-gradient(80%_90%_at_70%_20%,rgba(255,255,255,0.18),transparent_60%)]" />
        <span className="absolute inset-x-4 bottom-3 line-clamp-2 text-[28px] font-black uppercase leading-[0.95] text-white/90 tracking-tight [text-shadow:0_2px_12px_rgba(0,0,0,0.35)]">
          {c.category}
        </span>
      </div>
      <div className="flex shrink-0 flex-col gap-2.5 bg-black/55 p-3.5 backdrop-blur-xl">
        <OwnerRow c={c} light />
        <div className="flex items-center justify-between gap-3">
          <span className="line-clamp-2 min-w-0 text-base font-semibold leading-[1.25] text-white tracking-display">{c.title}</span>
          <Link
            href={`/campaigns/${c.id}`}
            tabIndex={active ? 0 : -1}
            draggable={false}
            className="flex h-8 shrink-0 items-center rounded-full bg-white px-4 text-sm font-semibold text-black active:scale-[0.97]"
          >
            View
          </Link>
        </div>
        <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto">
          <span className={pill}><StackIcon className="size-3.5" />{ownerCount} campaign{ownerCount === 1 ? "" : "s"}</span>
          {c.platforms.map((p) => (
            <span key={p} className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-white">
              <PlatformIcon platform={p} className="size-3.5" />
            </span>
          ))}
          <span className={pill}>{c.category}</span>
        </div>
      </div>
    </div>
  );
}
