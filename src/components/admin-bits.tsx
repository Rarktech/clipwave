import Link from "next/link";

export function AdminPage({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl leading-tight font-semibold text-page-text tracking-display">{title}</h2>
        <p className="text-sm text-page-text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

export function Section({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold text-page-text tracking-display">
        {title}
        {count !== undefined && <span className="rounded-full bg-fg/[0.07] px-2 py-0.5 text-xs font-medium text-page-text-muted">{count}</span>}
      </h3>
      {children}
    </section>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-fg/[0.03] px-6 py-8 text-center">
      <p className="text-sm font-semibold text-page-text">{title}</p>
      <p className="text-[13px] text-page-text-muted">{text}</p>
    </div>
  );
}

export function Item({ children }: { children: React.ReactNode }) {
  return <div className="surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-start">{children}</div>;
}

export function Pill({ tone, children }: { tone: "green" | "amber" | "red" | "grey" | "purple"; children: React.ReactNode }) {
  const t = {
    green: "bg-[#009961]/12 text-[#00804f] dark:text-[#34d399]",
    amber: "bg-[#f59e0b]/14 text-[#b45309] dark:text-[#fbbf24]",
    red: "bg-[#ef4444]/12 text-[#dc2626] dark:text-[#f87171]",
    grey: "bg-fg/[0.07] text-page-text-muted",
    purple: "bg-accent/14 text-accent-700 dark:text-accent-400",
  }[tone];
  return <span className={`inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-semibold ${t}`}>{children}</span>;
}

export function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="break-all text-accent-700 hover:underline dark:text-accent-400">{children}</a>;
}

export function In({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="font-medium text-page-text hover:underline">{children}</Link>;
}

export const ago = (iso: string, now: number) => {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 60) return m <= 1 ? "just now" : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

export function Skeleton() {
  return <div className="m-5 h-40 animate-[skel_1.6s_ease-in-out_infinite] rounded-2xl bg-thumb-bg" />;
}
