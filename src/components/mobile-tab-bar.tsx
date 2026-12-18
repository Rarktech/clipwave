"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { campaigns } from "@/lib/campaigns";
import { naira } from "@/lib/format";
import { OwnerAvatar, rateText, thumbBg } from "@/components/campaign-card";
import { BagIcon, ChatIcon, CompassIcon, FilmIcon, HomeIcon, InboxIcon, MegaphoneIcon, PlusIcon, SearchIcon, WalletIcon } from "@/components/icons";

const TABS = [
  { name: "Home", href: "/home", Icon: HomeIcon },
  { name: "Discover", href: "/discover", Icon: CompassIcon },
  { name: "Submissions", href: "/submissions", Icon: FilmIcon },
  { name: "Earnings", href: "/earnings", Icon: BagIcon },
];

const BRAND_TABS = [
  { name: "Overview", href: "/brand", Icon: HomeIcon },
  { name: "Campaigns", href: "/brand/campaigns", Icon: MegaphoneIcon },
  { name: "Review queue", href: "/brand/review", Icon: InboxIcon },
  { name: "Wallet", href: "/brand/wallet", Icon: WalletIcon },
];

/** Phones only: floating tab pill (bottom-left), chat + search buttons (bottom-right). */
export function MobileTabBar({ pathname, brand = false, onMore }: { pathname: string; brand?: boolean; onMore: () => void }) {
  const [searching, setSearching] = useState(false);
  const tabs = brand ? BRAND_TABS : TABS;
  // Most specific tab wins, so "/brand" isn't active on "/brand/wallet"
  const active = tabs.filter((t) => pathname === t.href || pathname.startsWith(t.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isActive = (href: string) => href === active;

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
        <nav aria-label="Main" className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-fg/10 bg-card-bg/85 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {tabs.map(({ name, href, Icon }) => {
            const on = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={name}
                aria-current={on ? "page" : undefined}
                className={`grid size-11 place-items-center rounded-full transition-colors ${on ? "bg-fg/15 text-page-text" : "text-page-text-muted active:bg-fg/10"}`}
              >
                <Icon className="size-5" />
              </Link>
            );
          })}
          <button aria-label="More pages" onClick={onMore} className="grid h-11 w-8 place-items-center rounded-full text-page-text-muted active:bg-fg/10">
            <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4">
              <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />
            </svg>
          </button>
        </nav>

        <div className="pointer-events-auto flex flex-col items-center gap-2.5">
          <Link href="/support" aria-label="Support chat" className="grid size-10 place-items-center rounded-full border border-fg/10 bg-card-bg/85 text-page-text shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <ChatIcon className="size-[18px]" />
          </Link>
          {brand ? (
            <Link
              href="/brand/campaigns/new"
              aria-label="New campaign"
              className="badge-accent grid size-[52px] place-items-center rounded-full text-white active:scale-95"
            >
              <PlusIcon className="size-[22px]" />
            </Link>
          ) : (
          <button
            aria-label="Search campaigns"
            onClick={() => setSearching(true)}
            className="grid size-[52px] place-items-center rounded-full border border-fg/10 bg-card-bg/85 text-page-text shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl active:scale-95"
          >
            <SearchIcon className="size-[22px]" />
          </button>
          )}
        </div>
      </div>

      {searching && <SearchSheet onClose={() => setSearching(false)} />}
    </>
  );
}

function SearchSheet({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [onClose]);

  const term = q.trim().toLowerCase();
  const results = term
    ? campaigns.filter((c) => [c.title, c.owner.name, c.category].some((s) => s.toLowerCase().includes(term)))
    : campaigns;

  return (
    <div role="dialog" aria-label="Search campaigns" className="fixed inset-0 z-50 flex flex-col bg-page-bg/95 backdrop-blur-xl md:hidden">
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-full bg-fg/[0.06] px-4">
          <SearchIcon className="size-4 shrink-0 text-page-text-muted" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search campaigns, brands…"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-page-text outline-none placeholder:text-page-text-muted"
          />
        </label>
        <button onClick={onClose} className="h-11 px-2 text-sm font-medium text-page-text">Cancel</button>
      </div>
      <ul className="flex-1 overflow-y-auto px-3 pb-6">
        {results.map((c) => (
          <li key={c.id}>
            <Link href={`/campaigns/${c.id}`} onClick={onClose} className="flex items-center gap-3 rounded-2xl p-2 active:bg-fg/[0.06]">
              <span className="size-12 shrink-0 rounded-xl" style={{ background: thumbBg(c) }} />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-sm font-semibold text-page-text tracking-display">{c.title}</span>
                <span className="flex min-w-0 items-center gap-1.5 text-xs text-page-text-muted">
                  <OwnerAvatar c={c} />
                  <span className="truncate">{c.owner.name}</span>
                  <span aria-hidden>·</span>
                  <span className="shrink-0 font-semibold text-money">{rateText(c.rate)}/1K</span>
                </span>
              </span>
              <span className="shrink-0 text-xs text-page-text-muted">{naira(c.budget)}</span>
            </Link>
          </li>
        ))}
        {results.length === 0 && <li className="px-2 py-10 text-center text-sm text-page-text-muted">No campaigns match “{q}”.</li>}
      </ul>
    </div>
  );
}
