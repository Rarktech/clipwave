"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { brief, getCampaign, topClips, type Campaign, type Clip } from "@/lib/campaigns";
import { naira, views } from "@/lib/format";
import { ageLabel, OwnerAvatar, rateText, thumbBg } from "@/components/campaign-card";
import { ArrowRightIcon, PlatformIcon, VerifiedIcon } from "@/components/icons";

const INTERVAL = 6000;

/** "Top clips": rotating campaign card on the left, auto-scrolling strip of best clips on the right. */
export function TopClips() {
  const featured = [...new Set(topClips.map((k) => k.campaignId))]
    .map((id) => getCampaign(id))
    .filter((c): c is Campaign => !!c)
    .slice(0, 6);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = featured.length;
  const go = (i: number) => setIndex(((i % n) + n) % n);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % n), INTERVAL);
    return () => clearTimeout(t);
  }, [index, n, paused]);

  if (n === 0) return null;
  const active = featured[index];
  const arrow = "pointer-events-auto flex size-[23.8px] cursor-pointer items-center justify-center rounded-full bg-fg/[0.06] transition-colors hover:bg-fg/[0.12]";

  return (
    <section aria-label="Top clips" className="w-full ps-6 pt-3 max-md:px-4">
      <div className="flex w-full items-center rounded-s-[24px] bg-card-bg max-md:flex-col max-md:items-stretch max-md:rounded-[16px]">
        {/* Left: featured campaign card */}
        <div className="z-[2] flex h-[431px] w-[442px] shrink-0 flex-col p-2 max-md:h-auto max-md:w-full">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative h-[415px] w-full overflow-clip rounded-[16px] border-[0.5px] border-fg/10 bg-[#172020] transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transform-none max-md:h-[340px]"
            style={{ boxShadow: "0 47px 19px rgba(0,0,0,0.01), 0 26px 16px rgba(0,0,0,0.05), 0 12px 12px rgba(0,0,0,0.09), 0 3px 6px rgba(0,0,0,0.1)" }}
          >
            {featured.map((c, i) => (
              <div key={c.id} aria-hidden className={`absolute inset-0 transition-opacity duration-[450ms] ease-out ${i === index ? "opacity-100" : "opacity-0"}`}>
                <div className="absolute inset-0 scale-[1.2] blur-[40px] brightness-[0.85]" style={{ background: thumbBg(c) }} />
                <div
                  className="absolute inset-x-[18px] top-0 h-[62%]"
                  style={{ background: thumbBg(c), maskImage: "linear-gradient(to right, transparent, black 28px, black calc(100% - 28px), transparent), linear-gradient(black, black calc(100% - 72px), transparent)", maskComposite: "intersect" }}
                />
              </div>
            ))}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
            <Link aria-label={`View ${active.title}`} href={`/campaigns/${active.id}`} className="absolute inset-0 cursor-pointer" />

            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5">
              <div className="flex w-full items-center justify-between">
                <span className="rounded-full border-[0.5px] border-white/50 bg-white/10 px-2.5 py-[5px] text-xs font-semibold leading-[1.4] text-white tracking-display">Top clips</span>
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <span className="flex items-center gap-1 rounded-full bg-white p-2">
                    {featured.map((c, i) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={`Show ${c.title}`}
                        aria-current={i === index}
                        onClick={() => go(i)}
                        className={`relative h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-300 after:absolute after:-inset-x-0.5 after:-inset-y-3 after:content-[''] motion-reduce:transition-none ${i === index ? "w-[31px] bg-black" : "w-1.5 bg-[#d1d1d1]"}`}
                      />
                    ))}
                  </span>
                  <button type="button" aria-label="Previous campaign" onClick={() => go(index - 1)} className={`${arrow} -scale-x-100`}>
                    <ArrowRightIcon className="h-[8.4px] w-[11.2px]" />
                  </button>
                  <button type="button" aria-label="Next campaign" onClick={() => go(index + 1)} className={arrow}>
                    <ArrowRightIcon className="h-[8.4px] w-[11.2px]" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-3">
                  <div className="grid">
                    {featured.map((c, i) => (
                      <div
                        key={c.id}
                        aria-hidden={i !== index}
                        className={`col-start-1 row-start-1 flex flex-col gap-3 self-end transition-[opacity,transform] duration-[400ms] ease-out ${i === index ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"}`}
                      >
                        <span className="line-clamp-3 w-full text-[26px] font-semibold leading-[1.2] text-white tracking-display max-md:text-[22px]">{c.title}</span>
                        <div className="flex flex-wrap items-center gap-1 pt-2 text-sm leading-5 text-white/70 [filter:drop-shadow(0_3px_3px_rgba(0,0,0,0.18))]">
                          <span className="flex min-w-0 items-center gap-1">
                            <OwnerAvatar c={c} />
                            <span className="truncate text-xs font-medium leading-[1.2] text-white">{c.owner.name}</span>
                            {c.owner.verified && <VerifiedIcon className="size-3.5 shrink-0" />}
                            <span className="shrink-0 text-xs font-medium leading-[1.2] text-white/40">·</span>
                            <span className="shrink-0 whitespace-nowrap text-xs font-medium leading-[1.2] text-white">{ageLabel(c.daysLive)}</span>
                          </span>
                          <span>{c.category}</span>
                          <span>·</span>
                          <span><span className="font-semibold text-white tracking-display">{rateText(c.rate)}</span>/1K views</span>
                          <span>·</span>
                          <span>{naira(c.budget)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="line-clamp-2 h-10 w-full text-sm leading-[1.4] text-white/70 tracking-display">{brief(active)}</p>
                </div>
                <div className="flex items-start">
                  <Link
                    href={`/campaigns/${active.id}`}
                    className="pointer-events-auto cursor-pointer rounded-full bg-white px-4 py-3 text-sm font-medium leading-none text-black transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
                  >
                    Join campaign
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: endless strip of the best-performing clips */}
        <div className="group z-[1] h-[431px] min-w-0 flex-1 self-stretch overflow-clip max-md:h-[449px] max-md:w-full max-md:flex-none" dir="ltr">
          <div className="flex h-full w-max items-center animate-[clips-marquee_60s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[...topClips, ...topClips].map((k, i) => (
              <ClipTile key={`${k.id}-${i}`} k={k} hidden={i >= topClips.length} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ClipTile({ k, hidden }: { k: Clip; hidden: boolean }) {
  const c = getCampaign(k.campaignId);
  if (!c) return null;
  const v = views(k.views);
  const [num, unit] = [v.replace(/[KM]$/, ""), v.match(/[KM]$/)?.[0] ?? ""];
  return (
    <Link
      href={`/campaigns/${c.id}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `${c.title}: clip with ${v} views`}
      className="me-3 flex w-[226px] shrink-0 flex-col gap-2"
    >
      <span className="relative block h-[401px] w-full overflow-clip rounded-[12px] bg-fg/[0.06]">
        <span className="absolute inset-0 opacity-90" style={{ background: thumbBg(c) }} />
        <span className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_35%,rgba(255,255,255,0.14),transparent_70%)]" />
        <span className="absolute inset-x-3 bottom-5 line-clamp-3 text-[15px] font-semibold leading-[1.2] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">{c.title}</span>
        <span className="absolute end-2.5 top-2.5 flex items-center gap-1 rounded-[7px] bg-black/[0.36] p-1.5 text-xs font-medium leading-none text-white">
          <PlatformIcon platform={k.platform} className="size-3 text-white" />
          <span className="whitespace-nowrap">{num}<span className="text-white/50">{unit}</span><span className="sr-only"> views</span></span>
        </span>
        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-fg/[0.24]">
          <span className="absolute inset-y-0 start-0 bg-white" style={{ width: `${k.progress}%` }} />
        </span>
      </span>
    </Link>
  );
}
