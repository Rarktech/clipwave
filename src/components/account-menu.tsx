"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ShieldIcon, TelegramIcon } from "@/components/icons";
import { applyTheme, readTheme, type ThemePref } from "@/lib/theme";
import { hasBrand, readAccount } from "@/lib/account";
import { signOut } from "@/lib/auth-client";

type Panel = "main" | "theme" | "language" | "legal";

const THEMES: { value: ThemePref; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match device" },
];

const LANGUAGES = ["English", "Pidgin", "Yorùbá", "Hausa", "Igbo"];

const P = { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true, className: "size-3.5 text-page-text-muted" } as const;
const ProfileGlyph = () => <svg {...P}><path fillRule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 13c-2.4 0-4.4 1-5.7 2.6A8 8 0 0 0 12 20a8 8 0 0 0 5.7-2.4C16.4 16 14.4 15 12 15Zm0-8.25a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z" /></svg>;
const BellGlyph = () => <svg {...P}><path d="M12 2a8.4 8.4 0 0 0-8.3 7.4L3 14a2.8 2.8 0 0 0 3 3.5h12a2.8 2.8 0 0 0 3-3.5l-.7-4.6A8.4 8.4 0 0 0 12 2Zm4.6 17H7.4a5 5 0 0 0 9.2 0Z" /></svg>;
const PeopleGlyph = () => <svg {...P}><path d="M12 13.75a4 4 0 0 1 4 4V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-1.25a4 4 0 0 1 4-4h6Zm6 0a4 4 0 0 1 4 4V19a1 1 0 0 1-1 1h-3v-2.2a6 6 0 0 0-1.5-4ZM9 4a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm6 0a4.5 4.5 0 0 1 .6 9 6 6 0 0 0-1.3-.8A6.5 6.5 0 0 0 13.8 4.2 4.5 4.5 0 0 1 15 4Z" /></svg>;
const SwitchGlyph = () => <svg {...P}><path fillRule="evenodd" d="M15.5 2.3a1 1 0 0 1 1.4 0l3.5 3.5a1.75 1.75 0 0 1 0 2.4l-3.5 3.5a1 1 0 0 1-1.4-1.4L17.8 8H4a1 1 0 0 1 0-2h13.8l-2.3-2.3a1 1 0 0 1 0-1.4Zm-7 10a1 1 0 0 1 0 1.4L6.2 16H20a1 1 0 1 1 0 2H6.2l2.3 2.3a1 1 0 1 1-1.4 1.4l-3.5-3.5a1.75 1.75 0 0 1 0-2.4l3.5-3.5a1 1 0 0 1 1.4 0Z" /></svg>;
const MoonGlyph = () => <svg {...P}><path d="M12.05 3.6a1 1 0 0 0-.9-1.56 10 10 0 1 0 10.8 10.8 1 1 0 0 0-1.55-.9A6 6 0 0 1 12.05 3.6Z" /></svg>;
const LangGlyph = () => <svg {...P}><path fillRule="evenodd" d="M8 3a1 1 0 0 1 1 1v1h3a1 1 0 1 1 0 2h-.6a9.6 9.6 0 0 1-1.96 4.8c.75.53 1.67.93 2.8 1.2a1 1 0 0 1-.48 1.95A8.8 8.8 0 0 1 8 13.25a8.8 8.8 0 0 1-3.76 1.72 1 1 0 0 1-.48-1.94c1.13-.28 2.05-.68 2.8-1.2A9.6 9.6 0 0 1 4.63 7H4a1 1 0 1 1 0-2h3V4a1 1 0 0 1 1-1Zm-1.34 4c.27 1.4.72 2.53 1.34 3.4.63-.87 1.08-2 1.34-3.4H6.66Zm8.5 4.3a2 2 0 0 1 3.68 0l3.08 7.3a1 1 0 1 1-1.84.78L19.5 18h-5l-.58 1.39a1 1 0 0 1-1.84-.78l3.08-7.3ZM15.35 16h3.3L17 12.08 15.35 16Z" /></svg>;
const DocGlyph = () => <svg {...P}><path fillRule="evenodd" d="M12 7a3 3 0 0 0 3 3h5v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h4v5Zm-3 10a1 1 0 1 0 0 2h6.5a1 1 0 1 0 0-2H9Zm0-4a1 1 0 1 0 0 2h3a1 1 0 1 0 0-2H9Z" /><path d="M19.4 8H15a1 1 0 0 1-1-1V2.6L19.4 8Z" /></svg>;
const Chevron = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`size-3 text-page-text-muted ${back ? "rotate-180" : ""}`}>
    <path fillRule="evenodd" d="M8.3 3.3a1 1 0 0 1 1.4 0l6.6 6.58a3 3 0 0 1 0 4.24L9.7 20.7a1 1 0 0 1-1.4-1.4l6.58-6.6a1 1 0 0 0 0-1.4L8.3 4.7a1 1 0 0 1 0-1.4Z" />
  </svg>
);
const Check = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5 text-accent">
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
);

const row = "relative z-10 flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-2 text-start pointer-coarse:active:bg-fg/[0.06]";
const label = "text-sm font-normal text-page-text tracking-display";
const iconBox = "flex size-4 shrink-0 items-center justify-center";

/** Avatar button + account dropdown (header, top right). */
export function AccountMenu({ username, avatar, brand = false, admin = false }: { username: string; avatar: string; brand?: boolean; admin?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>("main");
  const [lang, setLang] = useState("English");
  const [hl, setHl] = useState<{ top: number; height: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const [theme, setTheme] = useState<ThemePref>("dark");
  // Signed-up creators without a brand account get "Add a brand account" instead of the switch
  const [needsBrand, setNeedsBrand] = useState(false);
  useEffect(() => {
    const sync = () => { const a = readAccount(); setNeedsBrand(!!a?.onboarded && !hasBrand(a)); };
    sync();
    window.addEventListener("accountchange", sync);
    return () => window.removeEventListener("accountchange", sync);
  }, []);
  useEffect(() => {
    setLang(localStorage.getItem("lang") ?? "English");
    setTheme(readTheme());
    // "Match device" follows the OS setting live
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => { if (readTheme() === "system") applyTheme("system"); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const close = () => setOpen(false);
  const go = (p: Panel) => { setPanel(p); setHl(null); };
  // Sliding hover highlight that follows the pointer from row to row
  const track = (e: React.MouseEvent<HTMLElement>) => setHl({ top: e.currentTarget.offsetTop, height: e.currentTarget.offsetHeight });

  const Back = ({ title }: { title: string }) => (
    <button type="button" onMouseEnter={track} onClick={() => go("main")} className={row}>
      <span className={iconBox}><Chevron back /></span>
      <span className={`${label} font-medium`}>{title}</span>
    </button>
  );

  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => { setOpen((o) => !o); go("main"); }}
        className="flex h-9 items-center gap-2 rounded-full bg-fg/[0.06] py-1 ps-3 pe-1 transition-colors hover:bg-fg/10 max-md:ps-1"
      >
        <span className="max-w-[140px] truncate text-[13px] font-medium text-page-text tracking-display max-md:hidden">{username}</span>
        <span className="size-7 shrink-0 rounded-full" style={{ background: avatar }} />
      </button>

      {open && (
        <div
          role="menu"
          onMouseLeave={() => setHl(null)}
          className="absolute end-0 top-11 z-50 flex max-h-[calc(100svh-72px)] w-[220px] select-none flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-xl border border-fg/[0.06] bg-menu-bg p-1 shadow-[0_4px_12px_rgba(0,0,0,0.12)] scrollbar-hide"
        >
          {hl && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-1 rounded-[6px] bg-fg/[0.06] transition-[top,height] duration-150 ease-out"
              style={{ top: hl.top, height: hl.height }}
            />
          )}

          {panel === "main" && (
            <>
              <Link role="menuitem" href={brand ? "/brand/profile" : "/settings"} onMouseEnter={track} onClick={close} className={row}>
                <span className={iconBox}><ProfileGlyph /></span><span className={label}>Profile</span>
              </Link>
              <Link role="menuitem" href="/settings#notifications" onMouseEnter={track} onClick={close} className={row}>
                <span className={iconBox}><BellGlyph /></span><span className={label}>Notifications</span>
              </Link>
              <Link role="menuitem" href="/support" onMouseEnter={track} onClick={close} className={row}>
                <span className={iconBox}><PeopleGlyph /></span><span className={label}>Partners</span>
              </Link>
              <Link role="menuitem" href={brand ? "/home" : needsBrand ? "/onboarding/brand" : "/brand"} onMouseEnter={track} onClick={close} className={row}>
                <span className={iconBox}><SwitchGlyph /></span><span className={`${label} whitespace-nowrap`}>{brand ? "Switch to creator" : needsBrand ? "Add a brand account" : "Switch to brand"}</span>
              </Link>
              {admin && (
                <Link role="menuitem" href="/admin" onMouseEnter={track} onClick={close} className={row}>
                  <span className={iconBox}><ShieldIcon className="size-4" /></span><span className={label}>Admin</span>
                </Link>
              )}
              <button role="menuitem" type="button" onMouseEnter={track} onClick={() => go("theme")} className={`${row} justify-between`}>
                <span className="flex items-center gap-2"><span className={iconBox}><MoonGlyph /></span><span className={label}>Theme</span></span>
                <span className="flex items-center gap-1.5"><span className="text-xs text-page-text-muted tracking-display">{THEMES.find((t) => t.value === theme)?.label}</span><Chevron /></span>
              </button>
              <button role="menuitem" type="button" onMouseEnter={track} onClick={() => go("language")} className={`${row} justify-between`}>
                <span className="flex items-center gap-2"><span className={iconBox}><LangGlyph /></span><span className={label}>Language</span></span>
                <span className="flex items-center gap-1.5"><span className="max-w-[86px] truncate text-xs text-page-text-muted tracking-display">{lang}</span><Chevron /></span>
              </button>
              <Link role="menuitem" href="/settings" onMouseEnter={track} onClick={close} className={row}>
                <span className={iconBox}><TelegramIcon className="size-3.5 text-page-text-muted" /></span><span className={label}>Telegram</span>
              </Link>
              <button role="menuitem" type="button" onMouseEnter={track} onClick={() => go("legal")} className={`${row} justify-between`}>
                <span className="flex items-center gap-2"><span className={iconBox}><DocGlyph /></span><span className={label}>Legal</span></span>
                <Chevron />
              </button>
              <button role="menuitem" type="button" onMouseEnter={track} onClick={async () => { close(); await signOut(); router.replace("/login"); router.refresh(); }} className={`${row} w-full text-[#ef4444]`}>
                <span className={iconBox}>
                  <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden className="size-3"><path fillRule="evenodd" d="M2 1.33a.67.67 0 0 0-.67.67v8c0 .37.3.67.67.67h3.5a.67.67 0 1 1 0 1.33H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h3.5a.67.67 0 1 1 0 1.33H2Zm5.86 1.2c.26-.26.68-.26.94 0l3 3c.26.26.26.68 0 .94l-3 3a.67.67 0 0 1-.94-.94l1.86-1.86H3.83a.67.67 0 1 1 0-1.34h5.89L7.86 3.47a.67.67 0 0 1 0-.94Z" /></svg>
                </span>
                <span className="text-sm font-normal tracking-display">Log out</span>
              </button>
            </>
          )}

          {panel === "theme" && (
            <>
              <Back title="Theme" />
              {THEMES.map((t) => (
                <button
                  key={t.value}
                  role="menuitemradio"
                  aria-checked={t.value === theme}
                  type="button"
                  onMouseEnter={track}
                  onClick={() => { setTheme(t.value); applyTheme(t.value); }}
                  className={`${row} justify-between`}
                >
                  <span className={label}>{t.label}</span>{t.value === theme && <Check />}
                </button>
              ))}
            </>
          )}

          {panel === "language" && (
            <>
              <Back title="Language" />
              {LANGUAGES.map((l) => (
                <button
                  key={l}
                  role="menuitemradio"
                  aria-checked={l === lang}
                  type="button"
                  onMouseEnter={track}
                  onClick={() => { setLang(l); localStorage.setItem("lang", l); go("main"); }}
                  className={`${row} justify-between`}
                >
                  <span className={label}>{l}</span>{l === lang && <Check />}
                </button>
              ))}
            </>
          )}

          {panel === "legal" && (
            <>
              <Back title="Legal" />
              {["Terms of service", "Privacy policy", "Clipper guidelines"].map((t) => (
                <Link key={t} role="menuitem" href="/support" onMouseEnter={track} onClick={close} className={row}>
                  <span className={label}>{t}</span>
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
