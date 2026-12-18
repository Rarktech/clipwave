"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Pill tab bar with a sliding selected indicator and optional counts */
export function Segments<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current?.querySelector<HTMLElement>(`[data-v="${value}"]`);
    if (!el) return;
    const measure = () => setBox({ left: el.offsetLeft, width: el.offsetWidth });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [value]);

  const move = (dir: number) => {
    const i = options.findIndex((o) => o.value === value);
    const next = options[(i + dir + options.length) % options.length];
    onChange(next.value);
    wrap.current?.querySelector<HTMLElement>(`[data-v="${next.value}"]`)?.focus();
  };

  return (
    <div
      ref={wrap}
      role="tablist"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      className="relative inline-flex w-fit shrink-0 rounded-[14px] bg-fg/[0.06] p-0.5"
    >
      {box && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-0.5 h-8 rounded-[12px] bg-segment-thumb shadow-[0_2px_4px_rgba(0,0,0,0.06)] transition-[left,width] duration-200 ease-out"
          style={{ left: box.left, width: box.width }}
        />
      )}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            data-v={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={`relative z-[1] flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[12px] px-3 text-[13px] font-medium tracking-display outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${on ? "text-page-text" : "text-page-text-muted hover:text-page-text"}`}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] leading-none tabular-nums ${on ? "bg-fg/[0.1] text-page-text" : "bg-fg/[0.06]"}`}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
