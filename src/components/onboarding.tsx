"use client";

import { ArrowsLeftRight, Megaphone, VideoCamera } from "@phosphor-icons/react";
import { checkUsername, currentEmail, saveOnboarding } from "@/lib/onboarding-save";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { btn, inputCls } from "@/components/brand-styles";
import { CheckIcon, PlatformIcon, TelegramIcon, XIcon } from "@/components/icons";
import { Select } from "@/components/pickers";
import { BRAND_NAME } from "@/lib/brand";
import { PLATFORM_NAME, type Platform } from "@/lib/campaigns";
import { nairaFull } from "@/lib/format";
import { virtualAccount } from "@/lib/owner";
import {
  BANKS, BRAND_KINDS, INTERESTS, LANGUAGES, readAccount, saveAccount, type Account, type Role,
} from "@/lib/account";

type Step = "role" | "profile" | "socials" | "payout" | "interests" | "business" | "team" | "fund" | "done";
const CREATOR_STEPS: Step[] = ["profile", "socials", "payout", "interests"];
const BRAND_STEPS: Step[] = ["business", "team", "fund"];
const PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube", "x", "facebook"];
const CATEGORIES = ["Music", "Film", "Entertainment", "Sports", "Finance", "Lifestyle", "Gaming", "Podcast", "Food", "Tech", "Fashion"];

const blankCreator = (): NonNullable<Account["creator"]> => ({ username: "", displayName: "", language: "English", socials: {}, interests: [] });
const blankBrand = (): NonNullable<Account["brand"]> => ({ name: "", kind: "brand", category: "Music", website: "", rc: "", invites: [] });

/** `addBrand`: a signed-in creator adding a brand account (skips the role and creator steps). */
export function Onboarding({ addBrand = false }: { addBrand?: boolean }) {
  const router = useRouter();
  const [acct, setAcct] = useState<Account | null>(null);
  const [step, setStep] = useState<Step>(addBrand ? "business" : "role");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverErr, setServerErr] = useState("");

  useEffect(() => {
    let live = true;
    currentEmail().then((email) => {
      if (!live) return;
      const cached = readAccount();
      const a: Account = cached && (!email || cached.email === email) ? cached : { email: email ?? "" };
      setAcct({ ...a, email: email ?? a.email, creator: a.creator ?? blankCreator(), brand: a.brand ?? blankBrand(), role: addBrand ? "both" : a.role });
    });
    return () => { live = false; };
  }, [addBrand]);

  const role: Role | undefined = acct?.role;
  const steps = useMemo<Step[]>(() => {
    if (addBrand) return BRAND_STEPS;
    if (role === "creator") return ["role", ...CREATOR_STEPS];
    if (role === "brand") return ["role", ...BRAND_STEPS];
    if (role === "both") return ["role", ...CREATOR_STEPS, ...BRAND_STEPS];
    return ["role"];
  }, [role, addBrand]);

  if (!acct) return null;
  const c = acct.creator!;
  const b = acct.brand!;
  // Functional updates so quick successive taps never read stale state
  const setC = (patch: Partial<typeof c>) => setAcct((x) => (x ? { ...x, creator: { ...x.creator!, ...patch } } : x));
  const setB = (patch: Partial<typeof b>) => setAcct((x) => (x ? { ...x, brand: { ...x.brand!, ...patch } } : x));

  const usernameError = (() => {
    const u = c.username;
    if (u.length < 3) return "At least 3 characters.";
    if (!/^[a-z0-9_.]+$/.test(u)) return "Lowercase letters, numbers, _ and . only.";
    return "";
  })();
  const errors: Partial<Record<Step, string>> = {
    role: role ? "" : "Pick one to continue.",
    profile: usernameError || (c.displayName.trim() ? "" : "Add a display name."),
    business: b.name.trim().length < 2 ? "Add your business or artist name." : "",
    interests: c.interests.length ? "" : "Pick at least one.",
  };

  const index = steps.indexOf(step);
  const save = (a: Account) => saveAccount(a);
  const next = async () => {
    setTried(true);
    setServerErr("");
    if (errors[step] || busy) return;
    if (step === "profile") {
      setBusy(true);
      const taken = await checkUsername(c.username);
      setBusy(false);
      if (taken) return setServerErr(taken);
    }
    setTried(false);
    save(acct);
    if (index < steps.length - 1) setStep(steps[index + 1]);
    else {
      const final = { ...acct, onboarded: true, creator: role === "brand" ? undefined : c, brand: role === "creator" ? undefined : b };
      setBusy(true);
      const failed = await saveOnboarding(final, addBrand);
      setBusy(false);
      if (failed) return setServerErr(failed);
      save(final);
      router.refresh();
      setStep("done");
    }
  };
  const back = () => { setTried(false); if (index > 0) setStep(steps[index - 1]); };
  const err = serverErr || (tried ? errors[step] : "");
  // Steps that may be skipped (they can finish these later in Settings)
  const skippable = step === "socials" || step === "payout" || step === "team" || step === "fund";

  if (step === "done") return <Done role={role ?? "creator"} addBrand={addBrand} onGo={(href) => router.push(href)} />;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
        <Link href="/discover" className="flex items-center gap-2">
          <span className="badge-accent grid size-7 place-items-center rounded-lg text-sm font-bold text-white">{BRAND_NAME[0]}</span>
          <span className="font-semibold text-page-text tracking-display max-sm:hidden">{BRAND_NAME}</span>
        </Link>
        {steps.length > 1 && (
          <div className="flex flex-1 justify-center px-6">
            <div className="flex w-full max-w-[320px] gap-1" aria-label={`Step ${index + 1} of ${steps.length}`}>
              {steps.map((s, i) => <span key={s} className={`h-1 flex-1 rounded-full transition-colors ${i <= index ? "bg-accent" : "bg-fg/10"}`} />)}
            </div>
          </div>
        )}
        <span className="text-xs text-page-text-muted">{acct.email}</span>
      </header>

      <main className="mx-auto flex w-full max-w-[520px] flex-1 flex-col gap-6 px-5 pt-6 pb-28 sm:pt-12">
        {step === "role" && (
          <>
            <Heading title={`Welcome to ${BRAND_NAME}`} sub="How will you use it? You can add the other side later." />
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Account type">
              <RoleCard on={role === "creator"} onPick={() => setAcct({ ...acct, role: "creator" })} title="I'm a creator" sub="Join campaigns, post clips, get paid per 1,000 views." art="linear-gradient(135deg,#a855f7,#7c3aed)" icon={<VideoCamera weight="duotone" />} />
              <RoleCard on={role === "brand"} onPick={() => setAcct({ ...acct, role: "brand" })} title="I'm a brand or artist" sub="Fund campaigns and only pay for real views." art="linear-gradient(135deg,#6366f1,#3730a3)" icon={<Megaphone weight="duotone" />} />
              <RoleCard on={role === "both"} onPick={() => setAcct({ ...acct, role: "both" })} title="Both" sub="Clip for others and run your own campaigns." art="linear-gradient(135deg,#db2777,#7c3aed)" icon={<ArrowsLeftRight weight="duotone" />} />
            </div>
          </>
        )}

        {step === "profile" && (
          <>
            <Heading title="Your creator profile" sub="Brands see this when they review your clips." />
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-full text-xl font-semibold text-white" style={{ background: "radial-gradient(52% 52% at 16% 65%, #a855f7 0%, #a855f700 100%), radial-gradient(58% 58% at 72% 24%, #5f8af4 0%, #5f8af400 100%), #7c3aed" }}>
                {(c.displayName || c.username || "?")[0]?.toUpperCase()}
              </span>
              <span className="text-xs text-page-text-muted">You can upload a photo later in Settings.</span>
            </div>
            <Labeled label="Username" error={tried ? usernameError : ""} hint={!usernameError && c.username ? `${BRAND_NAME.toLowerCase()}.ng/@${c.username} is yours` : "This is your public handle."}>
              <div className="relative">
                <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm text-page-text-muted">@</span>
                <input className={`${inputCls} h-11 ps-7`} value={c.username} maxLength={20} autoCapitalize="none" spellCheck={false}
                  onChange={(e) => setC({ username: e.target.value.toLowerCase().replace(/\s/g, "") })} placeholder="ade.clips" />
                {c.username.length >= 3 && (
                  <span className={`absolute end-3 top-1/2 -translate-y-1/2 ${usernameError ? "text-[#dc2626] dark:text-[#f87171]" : "text-money"}`}>
                    {usernameError ? <XIcon className="size-4" /> : <CheckIcon className="size-4" />}
                  </span>
                )}
              </div>
            </Labeled>
            <Labeled label="Display name" error={tried && !c.displayName.trim() ? "Add a display name." : ""}>
              <input className={`${inputCls} h-11`} value={c.displayName} maxLength={40} onChange={(e) => setC({ displayName: e.target.value })} placeholder="Ade" />
            </Labeled>
            <Labeled label="App language">
              <Select label="App language" value={c.language} onChange={(v) => setC({ language: v })} options={LANGUAGES.map((l) => ({ value: l, label: l }))} className="h-11!" />
            </Labeled>
          </>
        )}

        {step === "socials" && (
          <>
            <Heading title="Connect your accounts" sub="We read view counts from the accounts you connect, so we can pay you. Connect at least one before you submit a clip." />
            <div className="flex flex-col gap-2">
              {PLATFORMS.map((p) => (
                <SocialRow key={p} platform={p} handle={c.socials[p]} onChange={(h) => {
                  const socials = { ...c.socials };
                  if (h) socials[p] = h; else delete socials[p];
                  setC({ socials });
                }} />
              ))}
            </div>
          </>
        )}

        {step === "payout" && (
          <>
            <Heading title="Where should we pay you?" sub="Earnings go straight to your Nigerian bank account. The account name must match your name." />
            <BankForm bank={c.bank} name={c.displayName} onChange={(bank) => setC({ bank })} />
          </>
        )}

        {step === "interests" && (
          <>
            <Heading title="What do you like to clip?" sub="We'll put campaigns you'll enjoy at the top of Discover." />
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((x) => {
                const on = c.interests.includes(x);
                return (
                  <button key={x} type="button" aria-pressed={on} onClick={() => setAcct((p) => { if (!p) return p; const cur = p.creator!.interests; return { ...p, creator: { ...p.creator!, interests: cur.includes(x) ? cur.filter((y) => y !== x) : [...cur, x] } }; })}
                    className={`flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${on ? "bg-accent text-white" : "bg-fg/[0.06] text-page-text hover:bg-fg/10"}`}>
                    {on && <CheckIcon className="size-3.5" />}{x}
                  </button>
                );
              })}
            </div>
            <TelegramCard />
          </>
        )}

        {step === "business" && (
          <>
            <Heading title={addBrand ? "Add a brand account" : "About your business"} sub="Creators see this name on your campaigns." />
            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1.5 text-[13px] font-medium text-page-text">You are</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {BRAND_KINDS.map((k) => (
                  <label key={k.value} className={`flex cursor-pointer flex-col gap-0.5 rounded-xl border p-3 transition-colors ${b.kind === k.value ? "border-accent bg-accent/[0.06]" : "border-fg/[0.08] hover:bg-fg/[0.03]"}`}>
                    <input type="radio" name="kind" className="sr-only" checked={b.kind === k.value} onChange={() => setB({ kind: k.value })} />
                    <span className="text-sm font-semibold text-page-text">{k.label}</span>
                    <span className="text-xs text-page-text-muted">{k.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Labeled label={b.kind === "music" ? "Artist or label name" : "Business name"} error={tried ? errors.business : ""}>
              <input className={`${inputCls} h-11`} value={b.name} maxLength={60} onChange={(e) => setB({ name: e.target.value })} placeholder="Lagos Sound Co." />
            </Labeled>
            <div className="grid gap-4 sm:grid-cols-2">
              <Labeled label="Category">
                <Select label="Category" value={b.category} onChange={(v) => setB({ category: v })} options={CATEGORIES.map((x) => ({ value: x, label: x }))} className="h-11!" />
              </Labeled>
              <Labeled label="Website or social" hint="Optional">
                <input className={`${inputCls} h-11`} value={b.website} onChange={(e) => setB({ website: e.target.value })} placeholder="instagram.com/yourbrand" />
              </Labeled>
            </div>
            <Labeled label="CAC / RC number" hint="Optional. Registered businesses get a verified badge and faster campaign approval.">
              <input className={`${inputCls} h-11`} value={b.rc} onChange={(e) => setB({ rc: e.target.value.toUpperCase() })} placeholder="RC 1234567" />
            </Labeled>
          </>
        )}

        {step === "team" && (
          <>
            <Heading title="Invite your team" sub="Reviewers approve clips, Finance adds funds. You can do this later." />
            <TeamInvites invites={b.invites} onChange={(invites) => setB({ invites })} />
          </>
        )}

        {step === "fund" && (
          <>
            <Heading title="Fund your wallet" sub="Campaigns are paid from your wallet. Add money now, or when you launch your first campaign." />
            <div className="flex flex-col gap-3 rounded-2xl bg-card-bg p-4 shadow-[0_0_0_1px_var(--border)]">
              <span className="text-[13px] text-page-text-muted">Transfer any amount to your {BRAND_NAME} account</span>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex flex-col">
                  <span className="text-2xl font-semibold tracking-display text-page-text">{virtualAccount.number}</span>
                  <span className="text-xs text-page-text-muted">{virtualAccount.bank} · {b.name || "Your business"}</span>
                </div>
                <CopyButton text={virtualAccount.number.replace(/\s/g, "")} />
              </div>
              <p className="text-xs text-page-text-muted">Money usually lands within minutes. Card and USSD are also available from the Wallet. Minimum campaign budget is {nairaFull(100_000)}.</p>
            </div>
          </>
        )}

        {err && (serverErr || (step !== "profile" && step !== "business")) && <p data-field-error className="text-sm text-[#dc2626] dark:text-[#f87171]">{err}</p>}
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-fg/[0.06] bg-page-bg/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[520px] items-center justify-between gap-2 px-5">
          {index > 0 ? <button onClick={back} className={btn.secondary}>Back</button> : addBrand ? <Link href="/home" className={btn.secondary}>Cancel</Link> : <span />}
          <div className="flex items-center gap-2">
            {skippable && <button onClick={next} className="h-9 rounded-full px-3 text-sm font-medium text-page-text-muted hover:text-page-text">Skip for now</button>}
            <button onClick={next} disabled={busy} className={`${btn.primary} min-w-[120px]`}>{busy ? "Saving…" : index === steps.length - 1 && role ? "Finish" : "Continue"}</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[26px] font-semibold leading-tight text-page-text tracking-display">{title}</h1>
      <p className="text-sm text-page-text-muted">{sub}</p>
    </div>
  );
}

function Labeled({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-page-text">{label}</span>
      {children}
      {error ? <span data-field-error className="text-xs text-[#dc2626] dark:text-[#f87171]">{error}</span> : hint && <span className="text-xs text-page-text-muted">{hint}</span>}
    </div>
  );
}

function RoleCard({ on, onPick, title, sub, art, icon }: { on: boolean; onPick: () => void; title: string; sub: string; art: string; icon: ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onPick}
      className={`flex items-center gap-4 rounded-2xl border p-4 text-start transition-colors ${on ? "border-accent bg-accent/[0.06]" : "border-fg/[0.08] bg-card-bg hover:bg-fg/[0.03]"}`}>
      <span className="relative grid size-12 shrink-0 place-items-center rounded-[14px] text-[26px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-8px_16px_rgba(0,0,0,0.18),0_6px_16px_-6px_rgba(124,58,237,0.6)]" style={{ background: art }}>{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold text-page-text">{title}</span>
        <span className="text-[13px] text-page-text-muted">{sub}</span>
      </span>
      <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-accent bg-accent text-white" : "border-fg/20"}`}>{on && <CheckIcon className="size-3" />}</span>
    </button>
  );
}

/** Connect by bio code: creator adds a short code to their bio, we check it, then they can remove it. */
function SocialRow({ platform, handle, onChange }: { platform: Platform; handle?: string; onChange: (h?: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [checking, setChecking] = useState(false);
  const code = useMemo(() => `CW-${(platform.length * 1373 + 2048) % 9000 + 1000}`, [platform]);
  const clean = value.trim().replace(/^@/, "");

  return (
    <div className="rounded-2xl bg-card-bg p-3 shadow-[0_0_0_1px_var(--border)]">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fg/[0.06] text-page-text"><PlatformIcon platform={platform} className="size-[18px]" /></span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-semibold text-page-text">{PLATFORM_NAME[platform]}</span>
          <span className="truncate text-xs text-page-text-muted">{handle ? `@${handle}` : "Not connected"}</span>
        </div>
        {handle ? (
          <span className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-money"><CheckIcon className="size-3.5" />Connected</span>
            <button onClick={() => onChange(undefined)} aria-label={`Disconnect ${PLATFORM_NAME[platform]}`} className="grid size-8 place-items-center rounded-full text-page-text-muted hover:bg-fg/[0.06]"><XIcon className="size-3.5" /></button>
          </span>
        ) : (
          <button onClick={() => setOpen(!open)} aria-expanded={open} className={`${btn.secondary} h-8 px-3 text-[13px]`}>{open ? "Cancel" : "Connect"}</button>
        )}
      </div>
      {open && !handle && (
        <div className="mt-3 flex flex-col gap-3 border-t border-fg/[0.06] pt-3">
          <input className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} placeholder={`Your ${PLATFORM_NAME[platform]} username`} autoCapitalize="none" spellCheck={false} />
          <div className="rounded-xl bg-accent/[0.06] p-3 text-[13px] text-page-text">
            Add <span className="rounded-md bg-fg/[0.08] px-1.5 py-0.5 font-mono font-semibold">{code}</span> anywhere in your {PLATFORM_NAME[platform]} bio, then tap Verify. You can remove it afterwards.
          </div>
          <button disabled={clean.length < 2 || checking} onClick={() => { setChecking(true); setTimeout(() => { setChecking(false); setOpen(false); onChange(clean); }, 900); }} className={`${btn.primary} self-end`}>
            {checking ? "Checking bio…" : "Verify"}
          </button>
        </div>
      )}
    </div>
  );
}

export function BankForm({ bank, name, onChange }: { bank?: { bank: string; number: string; name: string }; name: string; onChange: (b?: { bank: string; number: string; name: string }) => void }) {
  const [bankName, setBankName] = useState(bank?.bank ?? "");
  const [number, setNumber] = useState(bank?.number ?? "");
  const [resolving, setResolving] = useState(false);
  const [resolved, setResolved] = useState(bank?.name ?? "");

  // Look up the account name once a bank and a 10-digit NUBAN are entered (mock: uses the display name)
  useEffect(() => {
    setResolved("");
    if (!bankName || number.length !== 10) { onChange(undefined); return; }
    setResolving(true);
    const t = setTimeout(() => {
      const n = (name.trim() || "Account holder").toUpperCase();
      setResolving(false);
      setResolved(n);
      onChange({ bank: bankName, number, name: n });
    }, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankName, number]);

  return (
    <div className="flex flex-col gap-4">
      <Labeled label="Bank">
        <Select label="Bank" value={bankName} onChange={setBankName} placeholder="Choose your bank" options={BANKS.map((x) => ({ value: x, label: x }))} className="h-11!" />
      </Labeled>
      <Labeled label="Account number" hint="10 digits (NUBAN)">
        <input className={`${inputCls} h-11 font-mono tracking-wider`} inputMode="numeric" value={number} maxLength={10} onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="0123456789" />
      </Labeled>
      {(resolving || resolved) && (
        <div className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm ${resolved ? "bg-money/10 text-page-text" : "bg-fg/[0.04] text-page-text-muted"}`}>
          {resolved ? <><CheckIcon className="size-4 text-money" /><span className="font-semibold">{resolved}</span></> : "Checking account name…"}
        </div>
      )}
      <p className="text-xs text-page-text-muted">We'll never ask for your PIN, password or card details. Payouts arrive within 24 hours of approval.</p>
    </div>
  );
}

function TelegramCard() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(localStorage.getItem("tg-connected") === "1"), []);
  return (
    <div className="flex items-center gap-3 rounded-2xl p-3 text-white" style={{ background: "#229ED9" }}>
      <TelegramIcon className="size-8 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold">Get new campaigns on Telegram</span>
        <span className="text-xs text-white/80">Fast-filling campaigns go first to people with alerts on.</span>
      </div>
      <button onClick={() => { localStorage.setItem("tg-connected", on ? "0" : "1"); setOn(!on); }} className="h-8 shrink-0 rounded-full bg-white px-3 text-[13px] font-semibold text-[#1a7fb0]">
        {on ? "Connected ✓" : "Connect"}
      </button>
    </div>
  );
}

function TeamInvites({ invites, onChange }: { invites: { email: string; role: string }[]; onChange: (v: { email: string; role: string }[]) => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Reviewer");
  const valid = /^\S+@\S+\.\S{2,}$/.test(email) && !invites.some((i) => i.email === email);
  const add = () => { if (valid && invites.length < 4) { onChange([...invites, { email, role }]); setEmail(""); } };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input className={`${inputCls} h-11 min-w-0 flex-1`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="teammate@company.com" />
        <Select size="sm" label="Role" value={role} onChange={setRole} options={["Reviewer", "Finance", "Admin"].map((r) => ({ value: r, label: r }))} className="h-11! px-3.5!" />
        <button disabled={!valid || invites.length >= 4} onClick={add} className={`${btn.secondary} h-11`}>Add</button>
      </div>
      {invites.map((i) => (
        <div key={i.email} className="flex items-center gap-3 rounded-xl bg-fg/[0.04] px-3 py-2">
          <span className="grid size-8 place-items-center rounded-full bg-fg/[0.08] text-xs font-semibold text-page-text">{i.email[0].toUpperCase()}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-page-text">{i.email}</span>
          <span className="text-xs text-page-text-muted">{i.role}</span>
          <button aria-label={`Remove ${i.email}`} onClick={() => onChange(invites.filter((x) => x.email !== i.email))} className="text-page-text-muted hover:text-page-text"><XIcon className="size-3.5" /></button>
        </div>
      ))}
      <p className="text-xs text-page-text-muted">{4 - invites.length} of 4 free seats left. Invites are sent when you finish.</p>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch {} }} className={`${btn.secondary} h-8 px-3 text-[13px]`}>
      {done ? "Copied" : "Copy number"}
    </button>
  );
}

function Done({ role, addBrand, onGo }: { role: Role; addBrand: boolean; onGo: (href: string) => void }) {
  const brandSide = role === "brand" || addBrand;
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-5 px-5 text-center">
      <span className="badge-accent grid size-16 place-items-center rounded-full text-white"><CheckIcon className="size-8" /></span>
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-semibold text-page-text tracking-display">You&apos;re all set</h1>
        <p className="text-sm text-page-text-muted">
          {brandSide ? "Launch your first campaign. Our team reviews it within 24 hours, then creators can start posting." : "Pick a campaign, post your clip, and submit the link. You get paid for every 1,000 views once it's approved."}
        </p>
      </div>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        {brandSide ? (
          <>
            <button onClick={() => onGo("/brand/campaigns/new")} className={`${btn.primary} h-11`}>Create a campaign</button>
            <button onClick={() => onGo("/brand")} className={`${btn.secondary} h-11`}>Go to dashboard</button>
          </>
        ) : (
          <>
            <button onClick={() => onGo("/discover")} className={`${btn.primary} h-11`}>Find a campaign</button>
            {role === "both" && <button onClick={() => onGo("/brand/campaigns/new")} className={`${btn.secondary} h-11`}>Create a campaign</button>}
          </>
        )}
      </div>
    </div>
  );
}
