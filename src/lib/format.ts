/** Compact naira: 1_250_000 -> "₦1.3M", 850_000 -> "₦850K", 4_500 -> "₦4.5K" */
export function naira(amount: number): string {
  const abs = Math.abs(amount);
  const fmt = (n: number, suffix: string) =>
    `₦${n.toFixed(n >= 100 || Number.isInteger(n) ? 0 : 1).replace(/\.0$/, "")}${suffix}`;
  if (abs >= 1_000_000_000) return fmt(amount / 1_000_000_000, "B");
  if (abs >= 1_000_000) return fmt(amount / 1_000_000, "M");
  if (abs >= 1_000) return fmt(amount / 1_000, "K");
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

/** Views: 1000 -> "1.0K", 534 -> "534" */
export function views(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/** Age label from days since launch: "3w", "2mo", "5d" */
export function age(days: number): string {
  if (days >= 30) return `${Math.floor(days / 30)}mo`;
  if (days >= 7) return `${Math.floor(days / 7)}w`;
  return `${days}d`;
}

/** Exact naira for money screens: 1250000 -> "₦1,250,000" */
export function nairaFull(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}
