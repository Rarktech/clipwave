/** Class strings for brand screens. Kept out of the "use client" module so server pages get real strings. */

export const btn = {
  primary: "badge-accent inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white transition-transform active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40",
  secondary: "inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-fg/[0.06] px-4 text-sm font-medium text-page-text transition-colors hover:bg-fg/10 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40",
  inverse: "inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-inverse px-4 text-sm font-semibold text-inverse-text transition-transform active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40",
  danger: "inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#ef4444]/10 px-4 text-sm font-medium text-[#dc2626] transition-colors hover:bg-[#ef4444]/15 dark:text-[#f87171]",
};

export const inputCls =
  "h-10 w-full rounded-xl border border-fg/[0.08] bg-fg/[0.03] px-3 text-sm text-page-text outline-none transition-colors placeholder:text-page-text-muted focus:border-accent focus:ring-2 focus:ring-accent/25";
