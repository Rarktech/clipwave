"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { browserClient } from "@/lib/supabase/client";
import { BanknoteIcon, BellIcon, CheckCircleIcon, MegaphoneIcon, ShieldIcon } from "@/components/icons";

type Note = { id: string; kind: string; topic: string; title: string; body: string | null; href: string | null; read_at: string | null; created_at: string };
const COLS = "id, kind, topic, title, body, href, read_at, created_at";

const TOPIC = {
  new_campaigns: { Icon: MegaphoneIcon, cls: "bg-accent/15 text-accent-700 dark:text-accent-400" },
  reviews: { Icon: CheckCircleIcon, cls: "bg-[#009961]/14 text-[#00804f] dark:text-[#34d399]" },
  payouts: { Icon: BanknoteIcon, cls: "bg-[#009961]/14 text-[#00804f] dark:text-[#34d399]" },
  account: { Icon: ShieldIcon, cls: "bg-fg/[0.08] text-page-text" },
} as const;

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  return d < 7 ? `${d}d` : new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

/** Header bell: latest notifications, live as they arrive. Opening it marks them read. */
export function NotificationBell({ userId }: { userId: string }) {
  const [items, setItems] = useState<Note[] | null>(null);
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(new Set()); // unread when this panel opened
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = browserClient();
    let live = true;
    sb.from("notifications").select(COLS).order("created_at", { ascending: false }).limit(20).returns<Note[]>()
      .then(({ data }) => { if (live) setItems(data ?? []); });
    const channel = sb
      .channel(`notifications:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (msg) => setItems((list) => [msg.new as Note, ...(list ?? [])].slice(0, 30)))
      .subscribe();
    return () => { live = false; void sb.removeChannel(channel); };
  }, [userId]);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const unread = (items ?? []).filter((n) => !n.read_at);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unread.length) {
      setFresh(new Set(unread.map((n) => n.id)));
      const now = new Date().toISOString();
      setItems((list) => (list ?? []).map((n) => (n.read_at ? n : { ...n, read_at: now })));
      // Supabase queries only run when awaited or then()-ed
      void browserClient().from("notifications").update({ read_at: now }).is("read_at", null).eq("user_id", userId).then(() => {});
    }
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread.length ? `Notifications, ${unread.length} unread` : "Notifications"}
        className="relative flex size-9 items-center justify-center rounded-full bg-fg/[0.06] text-page-text transition-colors hover:bg-fg/10"
      >
        <BellIcon className="size-[18px]" />
        {unread.length > 0 && (
          <span aria-hidden className="absolute -end-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] leading-none font-bold text-white ring-2 ring-page-bg">
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute end-0 top-11 z-50 flex max-h-[min(560px,75svh)] w-[380px] flex-col overflow-hidden rounded-[20px] border border-fg/[0.06] bg-menu-bg shadow-[0_24px_60px_rgba(0,0,0,0.35)] max-sm:fixed max-sm:inset-x-3 max-sm:top-16 max-sm:w-auto"
        >
          <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
            <h3 className="text-[15px] font-semibold text-page-text tracking-display">Notifications</h3>
            <Link href="/settings#notifications" onClick={() => setOpen(false)} className="text-xs font-medium text-page-text-muted hover:text-page-text">Settings</Link>
          </div>
          <div className="overflow-y-auto overscroll-contain px-2 pb-2">
            {items === null ? (
              <div className="flex flex-col gap-2 p-2">
                {[0, 1, 2].map((i) => <div key={i} className="h-14 animate-[skel_1.6s_ease-in-out_infinite] rounded-xl bg-thumb-bg" />)}
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-fg/[0.06] text-page-text-muted"><BellIcon className="size-5" /></span>
                <p className="text-sm font-semibold text-page-text">You&apos;re all caught up</p>
                <p className="text-[13px] text-page-text-muted">Clip reviews, new campaigns and payouts show up here.</p>
              </div>
            ) : (
              <ul className="flex flex-col">
                {items.map((n) => {
                  const t = TOPIC[n.topic as keyof typeof TOPIC] ?? TOPIC.account;
                  const inner = (
                    <>
                      <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${t.cls}`}><t.Icon className="size-4" /></span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-baseline gap-2">
                          <span className="min-w-0 flex-1 text-[13px] font-semibold text-page-text">{n.title}</span>
                          <span className="shrink-0 text-[11px] text-page-text-muted">{ago(n.created_at)}</span>
                        </span>
                        {n.body && <span className="line-clamp-2 text-[13px] leading-snug text-page-text-muted">{n.body}</span>}
                      </span>
                      {fresh.has(n.id) && <span aria-label="New" className="mt-2 size-2 shrink-0 rounded-full bg-accent" />}
                    </>
                  );
                  const cls = `flex gap-3 rounded-xl px-2.5 py-2.5 transition-colors ${fresh.has(n.id) ? "bg-accent/[0.06]" : ""} hover:bg-fg/[0.05]`;
                  return (
                    <li key={n.id}>
                      {n.href ? <Link href={n.href} onClick={() => setOpen(false)} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
