"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Campaign, Platform } from "@/lib/campaigns";
import { BRAND_NAME } from "@/lib/brand";
import { CampaignCard, RankedTile } from "@/components/campaign-card";
import { CampaignRow } from "@/components/campaign-row";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { TopClips } from "@/components/top-clips";
import { PlatformIcon, SearchIcon, TelegramIcon, XIcon } from "@/components/icons";

type Row = { id: string; title: string; subtitle?: string; items: Campaign[] };
type Format = "all" | "clipping" | "ugc";

const FORMATS: { value: Format; label: string }[] = [
  { value: "all", label: "All" },
  { value: "clipping", label: "Clipping" },
  { value: "ugc", label: "UGC" },
];
const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "x", label: "X" },
  { value: "facebook", label: "Facebook" },
];

export function DiscoverView({ featured, top10, rows }: { featured: Campaign[]; top10: Campaign[]; rows: Row[] }) {
  const [format, setFormat] = useState<Format>("all");
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [fastOnly, setFastOnly] = useState(false);
  const [q, setQ] = useState("");

  const keep = (c: Campaign) =>
    (format === "all" || (c.format ?? "clipping") === format) &&
    (platforms.length === 0 || c.platforms.some((p) => platforms.includes(p))) &&
    (!fastOnly || c.fastReview);

  const [beginner, ...rest] = rows;
  const sections = [
    { ...beginner, ranked: false },
    { id: "top10", title: "Top 10 in Nigeria this week", subtitle: "Most paid out to clippers", items: top10, ranked: true },
    ...rest.map((r) => ({ ...r, ranked: false })),
  ]
    .map((s) => ({ ...s, items: s.items.filter(keep) }))
    .filter((s) => s.items.length > 0);

  const activeFilters = platforms.length + (fastOnly ? 1 : 0);

  // Search runs over every campaign on the page (each appears once)
  const term = q.trim().toLowerCase();
  const all = [...new Map([...featured, ...top10, ...rows.flatMap((r) => r.items)].map((c) => [c.id, c])).values()];
  const results = term
    ? all.filter((c) => keep(c) && [c.title, c.owner.name, c.category, ...c.platforms].some((t) => t.toLowerCase().includes(term)))
    : [];

  return (
    <>
      {/* Mobile only: type tabs + Filters (desktop keeps the full feed) */}
      <div className="hidden w-full items-center justify-between gap-2.5 px-3 py-2 max-md:flex">
        <FormatTabs value={format} onChange={setFormat} />
        <FiltersMenu
          count={activeFilters}
          platforms={platforms}
          setPlatforms={setPlatforms}
          fastOnly={fastOnly}
          setFastOnly={setFastOnly}
        />
      </div>

      <SearchBar value={q} onChange={setQ} />

      {term ? (
        <section aria-live="polite" className="px-6 pt-2 pb-10 max-md:px-4">
          <p className="mb-4 text-[13px] text-page-text-muted">
            {results.length === 0 ? "No campaigns" : `${results.length} campaign${results.length === 1 ? "" : "s"}`} for “{q.trim()}”
          </p>
          {results.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 min-[600px]:grid-cols-2 min-[768px]:grid-cols-1 min-[900px]:grid-cols-2 min-[1200px]:grid-cols-3">
              {results.map((c) => <CampaignCard key={c.id} c={c} fluid />)}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-fg/[0.03] px-6 py-10 text-center">
              <p className="text-[15px] font-semibold text-page-text tracking-display">Nothing matches that search</p>
              <p className="text-[13px] text-page-text-muted">Try a brand name, a category like Music or Comedy, or a platform.</p>
              <button onClick={() => setQ("")} className="mt-2 h-9 rounded-full bg-inverse px-4 text-sm font-semibold text-inverse-text active:scale-[0.97]">Clear search</button>
            </div>
          )}
        </section>
      ) : (
      <>
      <ConnectBanner />

      <FeaturedCarousel items={featured} />

      <TopClips />

      {sections.map((s) => (
        <CampaignRow key={s.id} title={s.title} subtitle={s.subtitle}>
          {s.ranked
            ? s.items.map((c, i) => <RankedTile key={c.id} c={c} rank={i + 1} />)
            : s.items.map((c) => <CampaignCard key={c.id} c={c} />)}
        </CampaignRow>
      ))}

      {sections.length === 0 && (
        <div className="mx-4 mt-8 flex flex-col items-center gap-2 rounded-2xl bg-fg/[0.03] px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-page-text tracking-display">No campaigns match</p>
          <p className="text-[13px] text-page-text-muted">Try another type or clear your filters.</p>
          <button
            onClick={() => { setFormat("all"); setPlatforms([]); setFastOnly(false); }}
            className="mt-2 h-9 rounded-full bg-inverse px-4 text-sm font-semibold text-inverse-text active:scale-[0.97]"
          >
            Show everything
          </button>
        </div>
      )}
      </>
      )}
    </>
  );
}

/* ---------- Search box at the top of the feed ---------- */

function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const box = useRef<HTMLInputElement>(null);
  // "/" jumps to the search box, like most search pages
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !t.closest("input, textarea, [contenteditable=true]")) {
        e.preventDefault();
        box.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="px-6 pt-3 pb-4 max-md:px-4 max-md:pt-1">
      <label className="group flex h-11 w-full items-center gap-2.5 rounded-full bg-fg/[0.05] ps-4 pe-1.5 shadow-[inset_0_0_0_0.5px_color-mix(in_oklab,var(--fg)_8%,transparent)] transition-[background-color,box-shadow] focus-within:bg-fg/[0.07] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-accent)]">
        <SearchIcon className="size-4 shrink-0 text-page-text-muted group-focus-within:text-page-text" />
        <input
          ref={box}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape") { onChange(""); e.currentTarget.blur(); } }}
          placeholder="Search campaigns, brands or categories"
          aria-label="Search campaigns"
          className="min-w-0 flex-1 bg-transparent text-sm text-page-text outline-none placeholder:text-page-text-muted pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button type="button" onClick={() => { onChange(""); box.current?.focus(); }} aria-label="Clear search" className="grid size-8 place-items-center rounded-full text-page-text-muted transition-colors hover:bg-fg/[0.07] hover:text-page-text">
            <XIcon className="size-4" />
          </button>
        ) : (
          <kbd className="me-1.5 rounded-md bg-fg/[0.06] px-1.5 py-0.5 font-sans text-[11px] text-page-text-muted max-md:hidden">/</kbd>
        )}
      </label>
    </div>
  );
}

/* ---------- All / Clipping / UGC pill segment with a sliding thumb ---------- */

function FormatTabs({ value, onChange }: { value: Format; onChange: (v: Format) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumb, setThumb] = useState({ x: 4, w: 39 });
  const i = FORMATS.findIndex((f) => f.value === value);

  useLayoutEffect(() => {
    const el = refs.current[i];
    if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
  }, [i]);

  return (
    <div role="tablist" aria-label="Campaign type" className="relative flex shrink-0 items-center rounded-[50px] border-[0.5px] border-fg/[0.12] bg-card-bg p-1">
      <span
        aria-hidden
        className="absolute top-1 h-[calc(100%-8px)] rounded-[80px] bg-fg/[0.16] transition-[transform,width] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ left: 0, width: thumb.w, transform: `translateX(${thumb.x}px)` }}
      />
      {FORMATS.map((f, idx) => (
        <button
          key={f.value}
          ref={(el) => { refs.current[idx] = el; }}
          role="tab"
          aria-selected={f.value === value}
          onClick={() => onChange(f.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") onChange(FORMATS[(idx + 1) % FORMATS.length].value);
            if (e.key === "ArrowLeft") onChange(FORMATS[(idx - 1 + FORMATS.length) % FORMATS.length].value);
          }}
          className={`relative z-[1] flex cursor-pointer items-center rounded-[80px] py-2.5 ps-2.5 pe-3 transition-opacity ${f.value === value ? "" : "opacity-50 hover:opacity-80"}`}
        >
          <span className="whitespace-nowrap text-sm font-medium leading-none text-page-text tracking-display">{f.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Filters pill + menu ---------- */

function FiltersMenu({
  count, platforms, setPlatforms, fastOnly, setFastOnly,
}: {
  count: number;
  platforms: Platform[];
  setPlatforms: (p: Platform[]) => void;
  fastOnly: boolean;
  setFastOnly: (v: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const toggle = (p: Platform) => setPlatforms(platforms.includes(p) ? platforms.filter((x) => x !== p) : [...platforms, p]);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-[0.5px] border-fg/[0.12] bg-fg/[0.06] px-3 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
      >
        <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-[13px] text-page-text">
          <path d="M2 4h12M4.5 8h7M7 12h2" />
        </svg>
        <span className="whitespace-nowrap text-sm font-medium leading-[1.25] text-page-text tracking-display">Filters</span>
        {count > 0 && (
          <span className="grid size-[18px] place-items-center rounded-full bg-accent text-[11px] font-semibold text-white">{count}</span>
        )}
        <svg aria-hidden viewBox="0 0 13 13" fill="none" className={`size-[13px] shrink-0 text-page-text opacity-50 transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M3.4 5.1 6.5 8.2 9.6 5.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
        </svg>
      </button>

      {open && (
        <div role="dialog" aria-label="Filters" className="absolute end-0 top-11 z-40 w-[264px] rounded-[18px] border border-fg/10 bg-menu-bg p-3 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
          <p className="px-1 pb-2 text-xs font-medium text-page-text-muted">Platforms</p>
          <div className="flex flex-wrap gap-1.5">
            {PLATFORMS.map((p) => {
              const on = platforms.includes(p.value);
              return (
                <button
                  key={p.value}
                  aria-pressed={on}
                  onClick={() => toggle(p.value)}
                  className={`flex h-8 items-center gap-1.5 rounded-full ps-2 pe-3 text-[13px] font-medium transition-colors ${on ? "bg-accent text-white" : "bg-fg/[0.06] text-page-text hover:bg-fg/10"}`}
                >
                  <PlatformIcon platform={p.value} className="size-3.5" />
                  {p.label}
                </button>
              );
            })}
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl bg-fg/[0.04] px-3 py-2.5">
            <span className="text-[13px] font-medium text-page-text">Fast review only</span>
            <input type="checkbox" checked={fastOnly} onChange={(e) => setFastOnly(e.target.checked)} className="size-4 accent-[#7C3AED]" />
          </label>
          {count > 0 && (
            <button onClick={() => { setPlatforms([]); setFastOnly(false); }} className="mt-2 w-full rounded-xl py-2 text-[13px] font-medium text-page-text-muted hover:text-page-text">
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Telegram connect banner (mobile only) ---------- */

function ConnectBanner() {
  const [connected, setConnected] = useState(true); // hidden until we read storage, avoids a flash
  useEffect(() => setConnected(localStorage.getItem("tg-connected") === "1"), []);
  if (connected) return null;

  return (
    <div className="px-3 pt-2.5 md:hidden">
      <div className="flex min-h-[60px] items-center gap-3 rounded-[18px] bg-[#229ED9] py-2.5 ps-3 pe-2.5 text-white">
        <span className="grid size-[38px] shrink-0 place-items-center rounded-full bg-fg/15">
          <TelegramIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-[1.2] tracking-display">Connect your Telegram</p>
          <p className="mt-0.5 text-[13px] leading-[1.25] text-white/75">Updates and payout pings</p>
        </div>
        <button
          type="button"
          onClick={() => { localStorage.setItem("tg-connected", "1"); setConnected(true); }}
          className="relative flex h-9 shrink-0 items-center rounded-full bg-white px-3.5 text-sm font-semibold text-black tracking-display transition-transform duration-[160ms] ease-out after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] active:scale-[0.97]"
        >
          Connect
        </button>
      </div>
      <div className="mt-2 flex items-start gap-2.5 rounded-[12px] bg-accent/[0.08] px-3 py-2.5 text-start text-page-text">
        <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="mt-0.5 size-4 shrink-0 text-accent">
          <path d="M12 2a6 6 0 0 0-6 6v3.6l-1.7 3A1 1 0 0 0 5.2 16h13.6a1 1 0 0 0 .9-1.4l-1.7-3V8a6 6 0 0 0-6-6Zm-2.8 16a3 3 0 0 0 5.6 0H9.2Z" />
        </svg>
        <p className="text-[13px] leading-[18px]">
          <span className="font-semibold">Start the {BRAND_NAME} bot after connecting.</span>{" "}
          <span className="text-page-text-muted">Telegram won&apos;t let us message you until you tap Start.</span>
        </p>
      </div>
    </div>
  );
}
