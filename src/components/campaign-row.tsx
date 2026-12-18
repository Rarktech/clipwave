"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/icons";

export function CampaignRow({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };
  useEffect(update, []);

  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  const btn = "flex size-[23.8px] items-center justify-center rounded-full bg-fg/[0.06] transition-opacity hover:bg-fg/[0.12]";

  return (
    <section className="mt-10 flex flex-col gap-6 max-md:mt-8">
      <div className="flex min-h-6 w-full items-center justify-between gap-3 px-6 max-md:px-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="min-w-0 truncate whitespace-nowrap text-xl font-semibold leading-[1.2] text-page-text tracking-display max-md:line-clamp-2 max-md:whitespace-normal">
            {title}
          </h2>
          {subtitle && <p className="truncate text-sm leading-[18px] text-white/50 tracking-display">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1.5 max-md:hidden">
          <button aria-label="Scroll back" disabled={edge.start} onClick={() => scroll(-1)} className={`${btn} -scale-x-100 ${edge.start ? "cursor-default opacity-40" : "cursor-pointer"}`}>
            <ArrowRightIcon className="h-[8.4px] w-[11.2px]" />
          </button>
          <button aria-label="Scroll forward" disabled={edge.end} onClick={() => scroll(1)} className={`${btn} ${edge.end ? "cursor-default opacity-40" : "cursor-pointer"}`}>
            <ArrowRightIcon className="h-[8.4px] w-[11.2px]" />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        onScroll={update}
        className="scrollbar-hide -mt-6 -mb-28 flex w-full gap-4 overflow-x-auto ps-6 pt-6 pb-28 after:block after:w-2 after:shrink-0 after:content-[''] max-md:gap-3 max-md:ps-4 max-md:after:w-1"
      >
        {children}
      </div>
    </section>
  );
}
