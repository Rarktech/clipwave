"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckIcon, ChevronDownIcon, XIcon } from "@/components/icons";
import { BRAND_NAME } from "@/lib/brand";

export function AnnouncementBar() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="bg-accent-gradient relative flex min-h-10 items-center justify-center px-10 text-center text-[13px] font-medium text-white">
      <Link href="/creators" className="hover:underline">Are you a creator? Sign up and start earning in naira →</Link>
      <button aria-label="Close" onClick={() => setOpen(false)} className="absolute right-3 grid size-7 place-items-center rounded-full hover:bg-white/15">
        <XIcon className="size-4" />
      </button>
    </div>
  );
}

export function EmailForm() {
  const [email, setEmail] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        location.href = `/signup`;
      }}
      className="mx-auto mt-8 flex h-14 w-full max-w-[460px] items-center rounded-full border-[0.5px] border-fg/15 bg-card-bg p-1.5"
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@brand.ng"
        className="min-w-0 flex-1 bg-transparent px-4 text-[15px] outline-none placeholder:text-page-text-muted"
      />
      <button className="bg-accent-gradient h-full shrink-0 rounded-full px-5 text-sm font-semibold text-white">Get started free</button>
    </form>
  );
}

const TABS = [
  { label: "Review submissions", rows: ["@tobi.clips · 48.2K views", "@amaka_edits · 21.7K views", "@lagosfunny · 9.4K views"], cta: "Approve" },
  { label: "Send payouts", rows: ["@tobi.clips · ₦72,300", "@amaka_edits · ₦32,550", "@lagosfunny · ₦14,100"], cta: "Paid" },
  { label: "Manage your creators", rows: ["@tobi.clips · Top creator", "@amaka_edits · Trusted", "@lagosfunny · New"], cta: "Message" },
];

export function ProductTabs() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((n) => (n + 1) % TABS.length), 4500);
    return () => clearTimeout(t);
  }, [i]);
  const tab = TABS[i];
  return (
    <div>
      <div className="scrollbar-hide -mx-4 overflow-x-auto px-4">
        <div className="mx-auto flex w-max gap-2">
          {TABS.map((t, n) => (
            <button
              key={t.label}
              onClick={() => setI(n)}
              className={`relative h-10 overflow-hidden rounded-full px-4 text-sm font-medium ${n === i ? "bg-fg/10 text-page-text" : "text-page-text-muted hover:bg-fg/[0.05]"}`}
            >
              {t.label}
              {n === i && <span key={i} className="bg-accent-gradient absolute bottom-0 left-0 h-[2px] animate-[grow_4.5s_linear_forwards]" />}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-6 aspect-[1280/900] max-w-[960px] overflow-hidden rounded-[20px] border-[0.5px] border-fg/10 bg-card-bg p-4 sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <p className="font-semibold">{tab.label}</p>
          <span className="rounded-full bg-fg/[0.06] px-3 py-1 text-xs text-page-text-muted">Afrobeats Summer Push</span>
        </div>
        <ul className="space-y-2.5">
          {tab.rows.map((r) => (
            <li key={r} className="flex items-center gap-3 rounded-2xl bg-fg/[0.04] p-3 sm:p-4">
              <span className="aspect-[9/16] w-8 shrink-0 rounded-md bg-accent/30 sm:w-12" />
              <span className="min-w-0 flex-1 truncate text-sm">{r}</span>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${tab.cta === "Paid" ? "bg-money/15 text-money" : "bg-accent/15 text-accent-400"}`}>{tab.cta}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-2.5">
      {items.map(([q, a], n) => (
        <div key={q} className="rounded-[18px] border-[0.5px] border-fg/10 sm:rounded-[22px]">
          <button onClick={() => setOpen(open === n ? null : n)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium sm:text-[19px]">
            {q}
            <ChevronDownIcon className={`size-5 shrink-0 transition-transform ${open === n ? "rotate-180" : ""}`} />
          </button>
          {open === n && <p className="px-5 pb-5 text-[15px] leading-relaxed text-page-text-muted">{a}</p>}
        </div>
      ))}
    </div>
  );
}

export function Check({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5 text-[15px]">
      <span className="grid size-5 place-items-center rounded-full bg-accent/20 text-accent-400"><CheckIcon className="size-3" /></span>
      {children}
    </li>
  );
}

