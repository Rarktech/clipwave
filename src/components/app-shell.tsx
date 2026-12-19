"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BRAND_NAME } from "@/lib/brand";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { AccountMenu } from "@/components/account-menu";
import { NotificationBell } from "@/components/notification-bell";
import { useMe } from "@/lib/use-me";
import { nameOf } from "@/lib/me-types";
import { business } from "@/lib/owner";
import { nairaFull } from "@/lib/format";
import {
  ArrowRightIcon, BagIcon, BanknoteIcon, ChartIcon, CompassIcon, FilmIcon, GearIcon,
  ChevronDownIcon, HelpIcon, HomeIcon, MegaphoneIcon, PanelIcon, PencilIcon,
  BuildingIcon, InboxIcon, PlusIcon, WalletIcon, ShieldIcon, FlagIcon, ChatIcon, TelegramIcon,
} from "@/components/icons";

const groups = [
  { label: "Discover", items: [
    { name: "Home", href: "/home", Icon: HomeIcon },
    { name: "Campaigns", href: "/campaigns", Icon: MegaphoneIcon },
    { name: "Discover", href: "/discover", Icon: CompassIcon },
  ] },
  { label: "My work", items: [
    { name: "Analytics", href: "/analytics", Icon: ChartIcon },
    { name: "Submissions", href: "/submissions", Icon: FilmIcon },
    { name: "Drafts", href: "/drafts", Icon: PencilIcon },
    { name: "Earnings", href: "/earnings", Icon: BagIcon },
  ] },
  { label: "Account", items: [
    { name: "Finance", href: "/finance", Icon: BanknoteIcon },
    { name: "Settings", href: "/settings", Icon: GearIcon },
    { name: "Support", href: "/support", Icon: HelpIcon },
  ] },
];

/** Campaign-owner navigation (everything under /brand) */
const brandGroups = [
  { label: "Brand", items: [
    { name: "Overview", href: "/brand", Icon: HomeIcon },
    { name: "Campaigns", href: "/brand/campaigns", Icon: MegaphoneIcon },
    { name: "New campaign", href: "/brand/campaigns/new", Icon: PlusIcon },
    { name: "Review queue", href: "/brand/review", Icon: InboxIcon },
  ] },
  { label: "Money", items: [
    { name: "Wallet", href: "/brand/wallet", Icon: WalletIcon },
  ] },
  { label: "Account", items: [
    { name: "Business profile", href: "/brand/profile", Icon: BuildingIcon },
    { name: "Support", href: "/support", Icon: HelpIcon },
  ] },
];

/** Platform moderation (everything under /admin, admins only) */
const adminGroups = [
  { label: "Admin", items: [
    { name: "Overview", href: "/admin", Icon: ShieldIcon },
    { name: "Campaigns", href: "/admin/campaigns", Icon: MegaphoneIcon },
    { name: "Brands", href: "/admin/brands", Icon: BuildingIcon },
    { name: "Clips", href: "/admin/clips", Icon: FlagIcon },
    { name: "Appeals", href: "/admin/disputes", Icon: ChatIcon },
  ] },
  { label: "Back to", items: [
    { name: "Creator app", href: "/home", Icon: HomeIcon },
    { name: "Brand app", href: "/brand", Icon: InboxIcon },
  ] },
];

/** Most specific nav item that matches the path */
const matchNav = (nav: typeof groups, path: string) =>
  nav.flatMap((g) => g.items).filter((i) => path === i.href || path.startsWith(i.href + "/")).sort((a, b) => b.href.length - a.href.length)[0];

const titleFor = (nav: typeof groups, path: string) =>
  matchNav(nav, path)?.name ?? BRAND_NAME;

const avatarFallback =
  "radial-gradient(52% 52% at 16% 65%, #a855f7 0%, #a855f700 100%), radial-gradient(58% 58% at 72% 24%, #5f8af4 0%, #5f8af400 100%), radial-gradient(60% 60% at 51% 84%, #fcc43b 0%, #fcc43b00 100%), #7c3aed";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const wide = pathname === "/discover";
  const detail = /^\/campaigns\/[^/]+$/.test(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsedState] = useState(false);
  useEffect(() => setCollapsedState(localStorage.getItem("sidebar-collapsed") === "1"), []);
  const setCollapsed = (v: boolean) => {
    setCollapsedState(v);
    localStorage.setItem("sidebar-collapsed", v ? "1" : "0");
  };
  const brand = pathname === "/brand" || pathname.startsWith("/brand/");
  const me = useMe();
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  const nav = admin ? adminGroups : brand ? brandGroups : groups;
  // Only the most specific matching item is active ("/brand" must not light up on "/brand/wallet")
  const activeHref = matchNav(nav, pathname)?.href;
  const isActive = (href: string) => href === activeHref;

  // Sign-up, log-in and onboarding are full-screen flows without the sidebar
  if (pathname === "/" || /^\/(signup|login|onboarding|b|creators)(\/|$)/.test(pathname)) {
    return <div className="min-h-screen bg-page-bg text-page-text">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-page-bg text-page-text">
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setMobileOpen(false)} />}

      {collapsed && (
        <aside
          aria-label="Sidebar"
          onClick={(e) => e.target === e.currentTarget && setCollapsed(false)}
          className="scrollbar-hide sticky top-0 z-40 flex h-screen w-16 shrink-0 cursor-ew-resize flex-col items-center overflow-y-auto overscroll-contain border-e-[0.5px] border-fg/10 bg-page-bg max-md:hidden"
        >
          <div className="flex flex-col items-center gap-1 p-2">
            <div className="flex flex-col items-center gap-1 pb-1">
              <Link href="/discover" aria-label={BRAND_NAME} className="flex size-10 items-center justify-center">
                <span className="badge-accent grid size-7 place-items-center rounded-lg text-sm font-bold text-white">{BRAND_NAME[0]}</span>
              </Link>
              <button
                aria-label="Expand sidebar"
                onClick={() => setCollapsed(false)}
                className="flex size-10 items-center justify-center rounded-lg text-sidebar-text-subtle transition-colors hover:bg-sidebar-hover"
              >
                <PanelIcon className="size-4" />
              </button>
            </div>
            {nav.flatMap((g) => g.items).map(({ name, href, Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-label={name}
                  title={name}
                  className={`group/rail flex size-10 items-center justify-center rounded-lg transition-colors duration-75 ${
                    active ? "bg-sidebar-active text-sidebar-text" : "text-sidebar-text-subtle hover:bg-sidebar-hover hover:text-sidebar-text"
                  }`}
                >
                  <Icon className={`size-5 ${active ? "opacity-100" : "opacity-50 group-hover/rail:opacity-100"}`} />
                </Link>
              );
            })}
          </div>
        </aside>
      )}

      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-[271px] shrink-0 flex-col bg-page-bg transition-transform duration-200 md:sticky md:top-0 md:h-screen ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:hidden" : "md:translate-x-0"}`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-2">
          <Link href={brand ? "/brand" : "/discover"} className="flex h-10 items-center gap-2 rounded-sm px-1.5 transition-opacity hover:opacity-80">
            <span className="badge-accent grid size-6 place-items-center rounded-md text-[13px] font-bold text-white">
              {BRAND_NAME[0]}
            </span>
            <span className="font-semibold text-page-text tracking-display">{BRAND_NAME}</span>
            {(brand || admin) && <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-accent-700 dark:text-accent-400">{admin ? "Admin" : "Business"}</span>}
          </Link>
          <button
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed(true)}
            className="flex size-7 items-center justify-center rounded-lg text-sidebar-text-subtle transition-colors hover:bg-sidebar-hover max-md:hidden"
          >
            <PanelIcon className="size-4" />
          </button>
        </div>

        <nav className="scrollbar-hide relative flex grow flex-col overflow-y-auto overscroll-contain px-3 pb-3">
          {nav.map((g) => (
            <div key={g.label}>
              <div className="mt-4 mb-2 ps-[10px] text-[11px] font-normal text-sidebar-section-label tracking-display">{g.label}</div>
              <div className="flex flex-col gap-0.5">
                {g.items.map(({ name, href, Icon }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      data-active={active}
                      className={`group flex h-8 items-center gap-2.5 rounded-lg px-[10px] text-sm font-medium leading-none tracking-display transition-[color,background-color] duration-75 ${
                        active
                          ? "bg-sidebar-active text-sidebar-text shadow-[inset_0_0_0_0.5px_color-mix(in_oklab,var(--fg)_10%,transparent)]"
                          : "text-sidebar-text-subtle hover:bg-sidebar-hover"
                      }`}
                    >
                      <Icon className={`size-5 ${active ? "opacity-100" : "opacity-50"}`} />
                      {name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {brand && (
          <div className="p-3 pt-1">
            <Link href="/brand/wallet" onClick={() => setMobileOpen(false)} className="flex flex-col gap-2 rounded-[12px] bg-fg/[0.04] p-3 transition-colors hover:bg-fg/[0.07]">
              <span className="text-xs text-page-text-muted">Wallet balance</span>
              <span className="text-lg font-semibold leading-none text-page-text tracking-display">{nairaFull(business.wallet)}</span>
              <span className="mt-1 flex h-8 items-center justify-center rounded-full bg-accent-gradient text-[13px] font-semibold text-white">Add funds</span>
            </Link>
          </div>
        )}

        {/* Alerts promo: points to Telegram + email settings */}
        <div className={`p-3 pt-1 [@media(max-height:500px)]:hidden ${brand || admin ? "hidden" : ""}`}>
          <Link href="/settings#notifications" onClick={() => setMobileOpen(false)} className="relative flex h-[255px] w-full flex-col justify-end overflow-clip rounded-[12px] border-3 border-black text-start shadow-[0_17px_17px_rgba(0,0,0,0.08),0_4px_9px_rgba(0,0,0,0.09)] transition-transform active:scale-[0.99]" style={{ background: "#171717" }}>
            <div className="absolute inset-x-0 top-[17px] h-[131px] bg-gradient-to-b from-transparent to-white/10 opacity-40" />
            <div className="absolute top-[34px] left-1/2 flex -translate-x-1/2 gap-6">
              <span className="grid size-[74px] place-items-center rounded-[20px] bg-[#229ED9] text-white shadow-lg"><TelegramIcon className="size-9" /></span>
              <span className="badge-accent grid size-[74px] place-items-center rounded-[20px] text-3xl font-bold text-white">{BRAND_NAME[0]}</span>
            </div>
            <div className="relative flex w-full flex-col gap-2 bg-[#030303] p-4 text-white">
              <div className="flex flex-col gap-[5px]">
                <p className="text-sm font-medium leading-none tracking-display">Get alerts on Telegram</p>
                <p className="w-[180px] text-xs leading-[1.3] opacity-50">New campaigns, clip reviews and payouts, straight to your phone.</p>
              </div>
              <p className="flex items-center gap-[5px] text-xs font-medium opacity-80">
                Set up alerts <ArrowRightIcon className="size-2.5" />
              </p>
            </div>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 shrink-0 bg-page-bg/80 backdrop-blur-md">
          <div className={`mx-auto flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-5 ${wide ? "" : "max-w-4xl"}`}>
            <div className="flex min-w-0 items-center gap-3">
              <button
                aria-label="Open navigation"
                onClick={() => setMobileOpen(true)}
                className={`-ms-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-page-text-muted transition-colors hover:bg-sidebar-hover md:hidden`}
              >
                <PanelIcon className="size-5" />
              </button>
              {detail ? (
                <button
                  type="button"
                  onClick={() => (window.history.length > 1 ? router.back() : router.push("/discover"))}
                  className="group inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-fg/[0.06] ps-2 pe-3 text-[13px] font-medium text-page-text transition-colors duration-150 hover:bg-fg/10 active:scale-95"
                >
                  <ChevronDownIcon className="size-3.5 rotate-90 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  <span>Back</span>
                </button>
              ) : WORK_SWITCH.some((w) => w.href === pathname) ? (
                <>
                  <h1 className="shrink-0 text-sm font-medium text-page-text tracking-display">Your</h1>
                  <WorkSwitcher pathname={pathname} />
                </>
              ) : (
                <h1 className="shrink-0 text-sm font-medium text-page-text tracking-display">{titleFor(nav, pathname)}</h1>
              )}
            </div>
            <div className="flex items-center gap-2">
              {pathname === "/finance" && (
                <Link href="/support#payouts" className="flex h-9 items-center rounded-full bg-fg/[0.06] px-3.5 text-[13px] font-medium text-page-text transition-colors hover:bg-fg/10 max-sm:hidden">
                  Payout questions
                </Link>
              )}
              {me && <NotificationBell userId={me.id} />}
              {me === null ? (
                <Link href="/login" className="flex h-9 items-center rounded-full bg-page-text px-4 text-[13px] font-medium text-page-bg transition-opacity hover:opacity-90">Log in</Link>
              ) : (
                <AccountMenu username={brand ? me?.brand?.name ?? business.name : me ? me.profile?.username ?? nameOf(me) : ""} avatar={me?.profile?.avatar_url ? `center / cover no-repeat url("${me.profile.avatar_url}")` : avatarFallback} brand={brand} admin={me?.profile?.role === "admin"} />
              )}
            </div>
          </div>
        </header>
        <main className={`mx-auto w-full flex-1 pb-16 ${detail ? "" : "max-md:pb-32"} ${wide ? "" : detail ? "max-w-[908px]" : "max-w-4xl"}`}>{children}</main>
      </div>
      {!detail && <MobileTabBar pathname={pathname} brand={brand} onMore={() => setMobileOpen(true)} />}
    </div>
  );
}

const WORK_SWITCH = [
  { name: "Campaigns", href: "/campaigns", Icon: MegaphoneIcon },
  { name: "Submissions", href: "/submissions", Icon: FilmIcon },
  { name: "Drafts", href: "/drafts", Icon: PencilIcon },
];

/** "Your [Campaigns v]" pill in the top bar: switches between the clipper's own lists. */
function WorkSwitcher({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = WORK_SWITCH.find((w) => w.href === pathname) ?? WORK_SWITCH[0];
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-7 min-w-0 items-center gap-1.5 rounded-full px-2 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--fg)_12%,transparent)] transition-colors hover:bg-fg/[0.03]"
      >
        <current.Icon className="size-4 shrink-0 text-page-text" />
        <span className="truncate text-[13px] font-medium text-page-text tracking-display">{current.name}</span>
        <ChevronDownIcon className="size-3 shrink-0 text-page-text-muted" />
      </button>
      {open && (
        <div role="menu" className="absolute start-0 top-9 z-50 w-48 rounded-xl bg-menu-bg p-1 border border-fg/[0.06] shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          {WORK_SWITCH.map((w) => (
            <Link
              key={w.href}
              role="menuitem"
              href={w.href}
              onClick={() => setOpen(false)}
              className={`flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium transition-colors hover:bg-fg/[0.06] ${w.href === pathname ? "text-page-text" : "text-page-text-muted"}`}
            >
              <w.Icon className="size-4" />
              {w.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
