"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronDownIcon, CalendarIcon } from "@/components/icons";

/**
 * Our own Select and DatePicker, so dropdowns and calendars match the app (menu surface,
 * rounded rows, purple selection) in both themes instead of the browser's native look.
 */

const triggerBase =
  "flex items-center justify-between gap-2 rounded-xl border border-fg/[0.08] bg-fg/[0.03] px-3 text-start text-sm text-page-text outline-none transition-colors hover:bg-fg/[0.05] focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/25";
const panel = "fixed z-[80] overflow-hidden rounded-[14px] border border-fg/[0.06] bg-menu-bg p-1 shadow-[0_12px_32px_rgba(0,0,0,0.22)] animate-[pop-in_120ms_ease-out]";

/** Fixed-position popover under (or above, if no room) the trigger; closes on outside press / Escape. */
function usePopover(minWidth = 0, height = 300) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const r = trigger.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.max(r.width, minWidth);
    const below = window.innerHeight - r.bottom;
    // Use the real panel height once it has rendered; the estimate only for the first frame
    const h = pop.current?.offsetHeight || height;
    const want = below < h + 12 && r.top > below ? r.top - 6 - h : r.bottom + 6;
    // Always keep the whole panel on screen
    const top = Math.max(8, Math.min(want, window.innerHeight - h - 8));
    const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8);
    setPos({ top, left, width });
  }, [minWidth, height]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const id = requestAnimationFrame(place);
    return () => cancelAnimationFrame(id);
  }, [open, place]);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!trigger.current?.contains(t) && !pop.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("mousedown", down);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("mousedown", down);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  const close = () => { setOpen(false); trigger.current?.focus(); };
  return { open, setOpen, close, pos, trigger, pop };
}

export type Option<T extends string | number> = { value: T; label: string; hint?: string };

export function Select<T extends string | number>({
  value, onChange, options, label, size = "md", className = "", placeholder = "Select",
}: {
  value: T; onChange: (v: T) => void; options: Option<T>[]; label: string;
  size?: "md" | "sm"; className?: string; placeholder?: string;
}) {
  const { open, setOpen, close, pos, trigger, pop } = usePopover(size === "sm" ? 160 : 0, Math.min(320, options.length * 36 + 10));
  const [active, setActive] = useState(0);
  const id = useId();
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (open) {
      const i = Math.max(0, options.findIndex((o) => o.value === value));
      setActive(i);
      requestAnimationFrame(() => pop.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" }));
    }
  }, [open, options, value, pop]);

  const pick = (o: Option<T>) => { onChange(o.value); close(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      setActive(n);
      pop.current?.querySelector<HTMLElement>(`[data-i="${n}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(options[active]); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={onKey}
        className={`${triggerBase} ${size === "sm" ? "h-8 shrink-0 rounded-full px-3 text-xs" : "h-10 w-full"} ${open ? "border-accent ring-2 ring-accent/25" : ""} ${className}`}
      >
        <span className={`truncate ${current ? "" : "text-page-text-muted"}`}>{current?.label ?? placeholder}</span>
        <ChevronDownIcon className={`shrink-0 text-page-text-muted transition-transform ${size === "sm" ? "size-3" : "size-4"} ${open ? "rotate-180" : ""}`} />
      </button>
      {open && pos && createPortal(
        <div
          ref={pop}
          id={id}
          role="listbox"
          aria-label={label}
          onKeyDown={onKey}
          className={`${panel} max-h-[320px] overflow-y-auto scrollbar-hide`}
          style={{ top: pos.top, left: pos.left, width: pos.width }}
        >
          {options.map((o, i) => {
            const sel = o.value === value;
            return (
              <button
                key={String(o.value)}
                type="button"
                role="option"
                aria-selected={sel}
                data-i={i}
                tabIndex={-1}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={`flex min-h-9 w-full items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-start text-sm text-page-text transition-colors ${i === active ? "bg-fg/[0.06]" : ""}`}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={`truncate ${sel ? "font-semibold" : ""}`}>{o.label}</span>
                  {o.hint && <span className="truncate text-xs text-page-text-muted">{o.hint}</span>}
                </span>
                {sel && <CheckIcon className="size-4 shrink-0 text-accent-700 dark:text-accent-400" />}
              </button>
            );
          })}
        </div>,
        document.body,
      )}
    </>
  );
}

// ---------- Date picker ----------

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]; // Monday first, as in Nigeria
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const prettyDate = (s: string) => (s ? parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

/** value / min are "YYYY-MM-DD" strings ("" = empty) */
export function DatePicker({ value, onChange, label, min, placeholder = "Pick a date" }: { value: string; onChange: (v: string) => void; label: string; min?: string; placeholder?: string }) {
  const { open, setOpen, close, pos, trigger, pop } = usePopover(288, 338);
  const today = iso(new Date());
  const [view, setView] = useState(() => parse(value || min || today));
  const [focus, setFocus] = useState(value || min || today);

  useEffect(() => {
    if (!open) return;
    const start = value || (min && min > today ? min : today);
    setView(parse(start));
    setFocus(start);
  }, [open, value, min, today]);

  useEffect(() => {
    if (open) pop.current?.querySelector<HTMLElement>(`[data-d="${focus}"]`)?.focus();
  }, [open, focus, view, pop]);

  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - offset + i));
  const disabled = (d: string) => !!min && d < min;
  const shiftMonth = (n: number) => setView(new Date(view.getFullYear(), view.getMonth() + n, 1));

  const move = (days: number) => {
    const d = parse(focus);
    d.setDate(d.getDate() + days);
    const s = iso(d);
    setFocus(s);
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) setView(new Date(d.getFullYear(), d.getMonth(), 1));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) { e.preventDefault(); move(map[e.key]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "Enter" && (e.target as HTMLElement).dataset.d) { e.preventDefault(); if (!disabled(focus)) { onChange(focus); close(); } }
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={value ? `${label}: ${prettyDate(value)}` : label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${triggerBase} h-10 w-full ${open ? "border-accent ring-2 ring-accent/25" : ""}`}
      >
        <span className={value ? "" : "text-page-text-muted"}>{value ? prettyDate(value) : placeholder}</span>
        <CalendarIcon className="size-4 shrink-0 text-page-text-muted" />
      </button>
      {open && pos && createPortal(
        <div ref={pop} role="dialog" aria-label={label} onKeyDown={onKey} className={`${panel} p-3`} style={{ top: pos.top, left: pos.left, width: 288 }}>
          <div className="mb-2 flex items-center justify-between">
            <span className="ps-1 text-sm font-semibold text-page-text tracking-display" aria-live="polite">{MONTHS[view.getMonth()]} {view.getFullYear()}</span>
            <div className="flex gap-0.5">
              <NavBtn label="Previous month" onClick={() => shiftMonth(-1)}>‹</NavBtn>
              <NavBtn label="Next month" onClick={() => shiftMonth(1)}>›</NavBtn>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center" role="grid">
            {DAYS.map((d) => <span key={d} className="pb-1 text-[11px] font-medium text-page-text-muted">{d}</span>)}
            {cells.map((d) => {
              const s = iso(d);
              const inMonth = d.getMonth() === view.getMonth();
              const sel = s === value;
              const off = disabled(s);
              return (
                <button
                  key={s}
                  type="button"
                  data-d={s}
                  tabIndex={s === focus ? 0 : -1}
                  disabled={off}
                  aria-pressed={sel}
                  aria-label={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  onClick={() => { onChange(s); close(); }}
                  className={`relative grid aspect-square place-items-center rounded-full text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-30 ${
                    sel ? "bg-accent-gradient font-semibold text-white" : inMonth ? "text-page-text hover:bg-fg/[0.06]" : "text-page-text-muted/60 hover:bg-fg/[0.04]"
                  }`}
                >
                  {d.getDate()}
                  {s === today && !sel && <span className="absolute bottom-1 size-1 rounded-full bg-accent" />}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-fg/[0.06] pt-2">
            <button type="button" onClick={() => { onChange(""); close(); }} className="rounded-full px-2.5 py-1 text-[13px] font-medium text-page-text-muted hover:bg-fg/[0.06] hover:text-page-text">Clear</button>
            <button type="button" disabled={disabled(today)} onClick={() => { onChange(today); close(); }} className="rounded-full px-2.5 py-1 text-[13px] font-medium text-accent-700 hover:bg-accent/10 disabled:opacity-30 dark:text-accent-400">Today</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function NavBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-8 place-items-center rounded-full text-lg leading-none text-page-text hover:bg-fg/[0.06]">
      {children}
    </button>
  );
}
