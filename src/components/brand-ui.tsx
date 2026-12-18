"use client";

import { useEffect, useRef } from "react";
import { naira } from "@/lib/format";
import { STATUS_LABEL, type CampaignStatus } from "@/lib/owner";
import { XIcon } from "@/components/icons";
import { inputCls } from "@/components/brand-styles";

export { btn, inputCls } from "@/components/brand-styles";

/** Shared pieces for the campaign-owner (brand) screens. Same tokens as the creator side, so both themes work. */


const STATUS_STYLE: Record<CampaignStatus, string> = {
  live: "bg-money/10 text-money",
  paused: "bg-[#f59e0b]/12 text-[#b45309] dark:text-[#fbbf24]",
  in_review: "bg-[#3b82f6]/10 text-[#2563eb] dark:text-[#60a5fa]",
  draft: "bg-fg/[0.06] text-page-text-muted",
  ended: "bg-fg/[0.06] text-page-text-muted",
};

export function StatusPill({ status }: { status: CampaignStatus }) {
  return (
    <span className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-semibold ${STATUS_STYLE[status]}`}>
      {status === "live" && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Live budget bar: paid (solid), pending = approved but unpaid (striped), remaining (track). */
export function BudgetBar({ paid, pending, budget, compact = false }: { paid: number; pending: number; budget: number; compact?: boolean }) {
  const pct = (n: number) => `${Math.min(100, (n / Math.max(1, budget)) * 100)}%`;
  const remaining = Math.max(0, budget - paid - pending);
  return (
    <div className="flex flex-col gap-2">
      <div className={`flex w-full overflow-hidden rounded-full bg-fg/[0.06] ${compact ? "h-1.5" : "h-2.5"}`} role="img" aria-label={`${naira(paid)} paid, ${naira(pending)} pending, ${naira(remaining)} remaining of ${naira(budget)}`}>
        <div className="bg-accent-gradient h-full" style={{ width: pct(paid) }} />
        <div className="h-full bg-accent/40 bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgba(255,255,255,0.25)_4px_8px)]" style={{ width: pct(pending) }} />
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-page-text-muted">
          <Legend swatch="bg-accent" label="Paid" value={naira(paid)} />
          <Legend swatch="bg-accent/40" label="Pending" value={naira(pending)} />
          <Legend swatch="bg-fg/[0.12]" label="Remaining" value={naira(remaining)} />
        </div>
      )}
    </div>
  );
}

function Legend({ swatch, label, value }: { swatch: string; label: string; value: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-2 rounded-full ${swatch}`} />
      {label} <span className="font-medium text-page-text">{value}</span>
    </span>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-card-bg p-4 shadow-[0_0_0_1px_var(--border)] ${className}`}>{children}</section>;
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-2xl font-semibold leading-tight text-page-text tracking-display">{title}</h2>
        {subtitle && <p className="text-sm text-page-text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CreatorAvatar({ hue, size = 28 }: { hue: number; size?: number }) {
  return (
    <span
      aria-hidden
      className="shrink-0 rounded-full"
      style={{ width: size, height: size, background: `radial-gradient(60% 60% at 30% 30%, hsl(${hue} 90% 70%), transparent), hsl(${(hue + 40) % 360} 70% 50%)` }}
    />
  );
}

/** Centered dialog with Escape / backdrop to close. */
export function Dialog({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Latest onClose without re-running the effect (callers pass inline arrows)
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", key);
    // Focus once when it opens: the first field if there is one, else the first button
    const body = ref.current;
    (body?.querySelector<HTMLElement>("input,select,textarea") ?? body?.querySelector<HTMLElement>("button"))?.focus();
    return () => document.removeEventListener("keydown", key);
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-3 sm:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal aria-label={title} className="flex max-h-[90svh] w-full max-w-[440px] flex-col overflow-hidden rounded-[20px] border border-fg/[0.06] bg-menu-bg shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h3 className="text-base font-semibold text-page-text tracking-display">{title}</h3>
          <button aria-label="Close" onClick={onClose} className="grid size-8 place-items-center rounded-full text-page-text-muted hover:bg-fg/[0.06]">
            <XIcon className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-fg/[0.06] px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}


export function Field({ label, hint, children, error }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-page-text">{label}</span>
      {children}
      {error ? <span data-field-error className="text-xs text-[#dc2626] dark:text-[#f87171]">{error}</span> : hint && <span className="text-xs text-page-text-muted">{hint}</span>}
    </label>
  );
}

/** Naira amount input: digits only, shows thousands separators */
export function MoneyInput({ value, onChange, placeholder, id }: { value: number; onChange: (n: number) => void; placeholder?: string; id?: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm text-page-text-muted">₦</span>
      <input
        id={id}
        inputMode="numeric"
        value={value ? value.toLocaleString("en-NG") : ""}
        placeholder={placeholder}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 12)) || 0)}
        className={`${inputCls} ps-7`}
      />
    </div>
  );
}
