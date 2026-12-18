import type { ReactNode } from "react";

/** Our own colour per metric. Their orange becomes our purple; green stays money only. */
export const tone = {
  neutral: { bg: "color-mix(in oklab, var(--fg) 6%, transparent)", fg: "var(--page-text)", glow: "rgba(224,224,224,0.12)" },
  accent: { bg: "rgba(167,139,250,0.08)", fg: "#A78BFA", glow: "rgba(124,58,237,0.16)" },
  money: { bg: "rgba(74,222,128,0.08)", fg: "#4ADE80", glow: "rgba(22,163,74,0.12)" },
  blue: { bg: "rgba(96,165,250,0.08)", fg: "#60A5FA", glow: "rgba(37,99,235,0.12)" },
  teal: { bg: "rgba(45,212,191,0.08)", fg: "#2DD4BF", glow: "rgba(13,148,136,0.12)" },
} as const;
export type Tone = keyof typeof tone;

/** Compact tile from the Home capture: 61px tall, icon block with a rounded right edge. */
export function StatTile({ icon, value, label, t = "neutral" }: { icon: ReactNode; value: string; label: string; t?: Tone }) {
  const c = tone[t];
  return (
    <div className="surface flex h-[61px] items-center gap-3 overflow-hidden rounded-2xl pe-3">
      <div className="flex h-[61px] w-[60px] shrink-0 items-center justify-center rounded-e-full" style={{ background: c.bg, color: c.fg }}>
        {icon}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <span className="text-sm font-medium text-page-text tracking-display">{value}</span>
        <span className="truncate text-xs text-page-text-muted tracking-display">{label}</span>
      </div>
    </div>
  );
}
