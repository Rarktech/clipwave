"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BanknoteIcon, LockIcon, PencilIcon, PlatformIcon, TelegramIcon } from "@/components/icons";
import { Segments } from "@/components/segments";
import { Select } from "@/components/pickers";
import { BRAND_NAME } from "@/lib/brand";
import type { Platform } from "@/lib/campaigns";
import { browserClient } from "@/lib/supabase/client";
import { refreshMe, useMe } from "@/lib/use-me";
import { nameOf, type Me } from "@/lib/me-types";

type Tab = "profile" | "accounts" | "notifications";

const avatarBg =
  "radial-gradient(52% 52% at 16% 65%, #a855f7 0%, #a855f700 100%), radial-gradient(58% 58% at 72% 24%, #5f8af4 0%, #5f8af400 100%), radial-gradient(60% 60% at 51% 84%, #fcc43b 0%, #fcc43b00 100%), #7c3aed";

export function SettingsView() {
  const [tab, setTab] = useState<Tab>("profile");
  const me = useMe();
  return (
    <div className="flex flex-col gap-4 px-4 py-4 tracking-display sm:px-5">
      <div className="scrollbar-hide min-w-0 overflow-x-auto">
        <Segments
          label="Settings sections"
          value={tab}
          onChange={setTab}
          options={[
            { value: "profile", label: "Profile" },
            { value: "accounts", label: "Accounts" },
            { value: "notifications", label: "Notifications" },
          ]}
        />
      </div>
      {!me ? (
        <div className="h-[420px] animate-[skel_1.6s_ease-in-out_infinite] rounded-2xl bg-fg/[0.04]" />
      ) : (
        <>
          {tab === "profile" && <Profile me={me} />}
          {tab === "accounts" && <Accounts me={me} />}
        </>
      )}
      {tab === "notifications" && <Notifications />}
    </div>
  );
}

function Profile({ me }: { me: Me }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const p = me.profile;
  const initial = { bio: p?.bio ?? "", lang: p?.language ?? "English" };
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [bio, setBio] = useState(initial.bio);
  const [lang, setLang] = useState(initial.lang);
  const [saved, setSaved] = useState(initial);
  const [board, setBoard] = useState(p?.show_on_leaderboards ?? true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [bank, setBank] = useState<{ bank: string; account_number: string } | null | undefined>(undefined);
  const dirty = bio !== saved.bio || lang !== saved.lang || !!file;
  const photo = preview ?? p?.avatar_url ?? null;

  useEffect(() => {
    browserClient().from("payout_accounts").select("bank, account_number").eq("profile_id", me.id).maybeSingle()
      .then(({ data }) => setBank(data ?? null));
  }, [me.id]);

  const pick = (f?: File) => {
    setMsg(null);
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) return setMsg({ ok: false, text: "Use a PNG, JPG, WebP or GIF image." });
    if (f.size > 5 * 1024 * 1024) return setMsg({ ok: false, text: "That image is over 5MB. Pick a smaller one." });
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const sb = browserClient();
    let avatar_url = p?.avatar_url ?? null;
    if (file) {
      const ext = file.type.split("/")[1].replace("jpeg", "jpg");
      const path = `${me.id}/avatar-${Date.now()}.${ext}`;
      const up = await sb.storage.from("avatars").upload(path, file, { contentType: file.type });
      if (up.error) { setBusy(false); return setMsg({ ok: false, text: "Couldn't upload that photo. Please try again." }); }
      avatar_url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await sb.from("profiles").update({ bio: bio.trim() || null, language: lang, avatar_url }).eq("id", me.id);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: "Couldn't save your changes. Please try again." });
    if (file && avatar_url) {
      // Clear out earlier photos so only the current one is kept.
      const keep = avatar_url.split("/avatars/")[1];
      const { data: old } = await sb.storage.from("avatars").list(me.id);
      const stale = (old ?? []).map((o) => `${me.id}/${o.name}`).filter((n) => n !== keep);
      if (stale.length) await sb.storage.from("avatars").remove(stale);
    }
    setSaved({ bio, lang });
    setFile(null);
    setMsg({ ok: true, text: "Saved." });
    void refreshMe();
  };

  const toggleBoard = async (v: boolean) => {
    setBoard(v);
    const { error } = await browserClient().from("profiles").update({ show_on_leaderboards: v }).eq("id", me.id);
    if (error) { setBoard(!v); setMsg({ ok: false, text: "Couldn't update that setting." }); }
  };

  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
      <div className="surface flex w-full flex-col gap-4 self-start rounded-2xl p-4">
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Edit profile photo" onClick={() => fileRef.current?.click()} className="relative size-16 shrink-0 cursor-pointer">
            <span className="block size-full overflow-hidden rounded-full" style={photo ? { backgroundImage: `url("${photo}")`, backgroundSize: "cover", backgroundPosition: "center" } : { background: avatarBg }} />
            <span className="absolute -end-1 -bottom-1 flex size-7 items-center justify-center rounded-full bg-page-text text-page-bg ring-2 ring-page-bg">
              <PencilIcon className="size-3.5" />
            </span>
          </button>
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <span className="text-sm font-medium text-page-text">{p?.username ?? nameOf(me)}</span>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="h-8 cursor-pointer rounded-full bg-fg/[0.06] px-2.5 text-sm font-medium text-page-text transition-[background,transform] hover:bg-fg/[0.1] active:scale-[0.98]"
            >
              Upload photo
            </button>
            <span className="text-xs text-page-text-muted">PNG, JPG, WebP or GIF, up to 5MB</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Username" hint={`Your ${BRAND_NAME} username`}>
            <Locked value={p?.username ?? "Not set"} />
          </Field>
          <Field label="Email">
            <Locked value={me.email} />
          </Field>
          <div className="flex flex-col gap-2">
            <label htmlFor="bio" className="text-xs text-page-text-muted">Bio</label>
            <div className="flex flex-col rounded-[14px] bg-fg/[0.03] text-sm focus-within:ring-1 focus-within:ring-fg/[0.12]">
              <textarea
                id="bio"
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-sm text-page-text outline-none"
              />
              <span className="self-end px-3.5 pb-2 text-xs text-page-text-muted">{bio.length}/300</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs text-page-text-muted">Language</span>
            <Select label="Language" value={lang} onChange={setLang} className="h-11! rounded-[18px]! border-transparent! bg-fg/[0.06]! px-3.5! hover:bg-fg/[0.1]!"
              options={["English", "Nigerian Pidgin", "Yorùbá", "Hausa", "Igbo"].map((l) => ({ value: l, label: l }))} />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          {msg && <span role="status" className={`text-xs ${msg.ok ? "text-money" : "text-[#dc2626] dark:text-[#f87171]"}`}>{msg.text}</span>}
          <button
            type="button"
            disabled={!dirty || busy}
            onClick={save}
            className="h-10 cursor-pointer rounded-full bg-page-text px-3.5 text-sm font-medium text-page-bg transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-20"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
        <button type="button" className="cursor-pointer self-start text-xs text-page-text-muted underline underline-offset-2 hover:text-page-text">
          Delete my account
        </button>
      </div>

      <div className="flex flex-col gap-2 self-start">
        <div className="surface flex min-h-16 items-center gap-3 rounded-2xl px-4 py-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <span id="board-label" className="text-[15px] font-medium text-page-text">Show me on public leaderboards</span>
            <span className="text-[13px] leading-[18px] text-page-text-muted">
              Your name, photo and earnings can appear on leaderboards anyone can see. Turn this off to show only your rank.
            </span>
          </div>
          <Toggle on={board} onChange={toggleBoard} labelledBy="board-label" />
        </div>
        <ConnectCard
          icon={<TelegramIcon className="size-5 text-[#29a9eb]" />}
          title="Telegram"
          text="Get new campaign alerts on Telegram"
          soon
        />
        <ConnectCard
          icon={<BanknoteIcon className="size-5 text-money" />}
          title="Bank account"
          text={bank ? `${bank.bank} ····${bank.account_number.slice(-4)}` : bank === null ? "Add your payout account to get paid in naira" : "Checking…"}
          href="/finance"
          action={bank ? "Change" : "Add"}
        />
      </div>
    </div>
  );
}

const SOCIALS: { p: Platform; name: string }[] = [
  { p: "tiktok", name: "TikTok" },
  { p: "instagram", name: "Instagram" },
  { p: "youtube", name: "YouTube" },
  { p: "x", name: "X" },
  { p: "facebook", name: "Facebook" },
];

function Accounts({ me }: { me: Me }) {
  const claimed = me.profile?.claimed_socials ?? {};
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
      {SOCIALS.map((s) => {
        const handle = claimed[s.p];
        return (
          <ConnectCard
            key={s.p}
            icon={<PlatformIcon platform={s.p} className="size-5 text-page-text" />}
            title={s.name}
            text={handle ? `@${handle.replace(/^@/, "")} added. Connect it so views count automatically.` : `Connect ${s.name} so views count automatically`}
            soon
          />
        );
      })}
    </div>
  );
}

const NOTES = [
  ["New campaigns", "When a brand launches a campaign that fits your niche"],
  ["Clip reviewed", "When a clip is approved or rejected"],
  ["Payouts", "When naira lands in your balance or bank"],
  ["Budget running low", "When a campaign you joined is close to its budget"],
  ["Product news", "Occasional updates about new features"],
] as const;

function Notifications() {
  const [on, setOn] = useState<boolean[]>([true, true, true, true, false]);
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
      {NOTES.map(([t, d], i) => (
        <div key={t} className="surface flex min-h-16 items-center gap-3 rounded-2xl px-4 py-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <span id={`n${i}`} className="text-[15px] font-medium text-page-text">{t}</span>
            <span className="text-[13px] leading-[18px] text-page-text-muted">{d}</span>
          </div>
          <Toggle on={on[i]} onChange={(v) => setOn((o) => o.map((x, j) => (j === i ? v : x)))} labelledBy={`n${i}`} />
        </div>
      ))}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs text-page-text-muted">{label}</span>
      {children}
      {hint && <span className="text-xs text-page-text-muted">{hint}</span>}
    </div>
  );
}

function Locked({ value }: { value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-[14px] bg-fg/[0.03] px-3.5 py-3 text-sm text-page-text-muted">
      <span className="truncate">{value}</span>
      <LockIcon className="size-4 shrink-0" />
    </div>
  );
}

function Toggle({ on, onChange, labelledBy }: { on: boolean; onChange: (v: boolean) => void; labelledBy: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${on ? "bg-accent" : "bg-fg/[0.12]"}`}
    >
      <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-[left] duration-200 ease-out ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

function ConnectCard({ icon, title, text, href, action = "Connect", soon }: { icon: React.ReactNode; title: string; text: string; href?: string; action?: string; soon?: boolean }) {
  return (
    <div className="surface flex items-center gap-3 rounded-2xl p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-fg/[0.04]">{icon}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-medium text-page-text">{title}</span>
        <span className="text-xs break-words text-page-text-muted">{text}</span>
      </div>
      {soon ? (
        <span className="shrink-0 rounded-full bg-fg/[0.06] px-3 py-1.5 text-xs font-medium text-page-text-muted">Coming soon</span>
      ) : href ? (
        <Link href={href} className="badge-accent shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 active:opacity-80">
          {action}
        </Link>
      ) : null}
    </div>
  );
}
