"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CampaignCard } from "@/components/campaign-card";
import { Card, Field, MoneyInput, btn, inputCls } from "@/components/brand-ui";
import { DatePicker, Select, prettyDate } from "@/components/pickers";
import { CheckIcon, LinkIcon, PlatformIcon, PlusIcon, UploadIcon, XIcon } from "@/components/icons";
import { PLATFORM_NAME, type Campaign, type Platform } from "@/lib/campaigns";
import { naira, nairaFull, views } from "@/lib/format";
import { business, CAMPAIGN_TYPES, virtualAccount, type CampaignType } from "@/lib/owner";

const STEPS = ["Basics", "Rules & assets", "Budget", "Review & fund"] as const;
const CATEGORIES = ["Music", "Film", "Entertainment", "Sports", "Finance", "Lifestyle", "Gaming", "Podcast", "Food", "Tech"];
const PLATFORMS: Platform[] = ["tiktok", "instagram", "youtube", "x", "facebook"];
const THUMBS: [string, string][] = [["#2a1446", "#7c3aed"], ["#12233f", "#2563eb"], ["#3a1030", "#db2777"], ["#2b2410", "#ca8a04"], ["#0f2a22", "#059669"]];

type Draft = {
  title: string; type: CampaignType; category: string; brief: string; platforms: Platform[];
  dos: string[]; donts: string[]; hashtag: string; sound: string; links: string[]; files: string[];
  rate: number; budget: number; maxPerCreator: number; maxPerPost: number; minViews: number;
  start: string; end: string; autoApprove: boolean; thumb: number;
};

const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const empty: Draft = {
  title: "", type: "clipping", category: "Music", brief: "", platforms: ["tiktok", "instagram"],
  dos: [""], donts: [""], hashtag: "", sound: "", links: [], files: [],
  rate: 1500, budget: 2_000_000, maxPerCreator: 150_000, maxPerPost: 60_000, minViews: 1000,
  start: "", end: "", autoApprove: false, thumb: 0,
};

export function CampaignBuilder() {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(empty);
  const [tried, setTried] = useState(false);
  const [method, setMethod] = useState<"wallet" | "card" | "transfer" | "ussd">("wallet");
  const [rulesOk, setRulesOk] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [cover, setCover] = useState<Cover | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const errors = useMemo(() => {
    const e: Partial<Record<keyof Draft | "rules", string>> = {};
    if (step === 0) {
      if (d.title.trim().length < 6) e.title = "Give it a clear title (at least 6 characters).";
      if (d.brief.trim().length < 30) e.brief = "Tell creators what to make (at least 30 characters).";
      if (d.platforms.length === 0) e.platforms = "Pick at least one platform.";
    }
    if (step === 1 && d.type === "music" && !d.sound.trim()) e.sound = "Music promos need the sound creators should use.";
    if (step === 2) {
      if (d.rate < 100) e.rate = "Minimum is ₦100 per 1,000 views.";
      if (d.budget < 100_000) e.budget = "Minimum budget is ₦100,000.";
      if (d.maxPerCreator > d.budget) e.maxPerCreator = "Can't be more than the total budget.";
      if (d.maxPerPost > d.maxPerCreator) e.maxPerPost = "Can't be more than the per-creator cap.";
      if (!d.start || !d.end) e.start = "Pick a start and end date.";
      else if (d.end <= d.start) e.start = "End date must be after the start date.";
    }
    if (step === 3 && !rulesOk) e.rules = "Please confirm the content rules.";
    return e;
  }, [d, step, rulesOk]);

  const next = () => {
    setTried(true);
    if (Object.keys(errors).length) {
      requestAnimationFrame(() => document.querySelector("[data-field-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    setTried(false);
    if (step < STEPS.length - 1) setStep(step + 1);
    else setSubmitted(true);
  };
  const err = (k: keyof Draft | "rules") => (tried ? errors[k] : undefined);

  // Preview uses the real discover card so owners see exactly what creators will see
  const preview: Campaign = {
    id: "preview", title: d.title || "Your campaign title", owner: { name: business.name, verified: business.verified, hue: business.hue },
    category: d.category, daysLive: 0, platforms: d.platforms.length ? d.platforms : ["tiktok"], rate: { kind: "fixed", perK: d.rate || 0 },
    budget: d.budget, paid: 0, creators: 0, minViewsToPay: d.minViews, fastReview: d.autoApprove, format: d.type === "ugc" ? "ugc" : "clipping", thumb: THUMBS[d.thumb], cover: cover?.url,
  };
  const estViews = d.rate ? (d.budget / d.rate) * 1000 : 0;
  const walletShort = business.wallet < d.budget;
  // Wallet can't cover it -> fall back to card
  const pay = walletShort && method === "wallet" ? "card" : method;

  if (submitted) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
        <span className="badge-accent grid size-14 place-items-center rounded-full text-white"><CheckIcon className="size-7" /></span>
        <h2 className="text-2xl font-semibold text-page-text tracking-display">Submitted for review</h2>
        <p className="text-sm text-page-text-muted">
          {nairaFull(d.budget)} is held with our payment provider. Our team checks every campaign against the content rules before it goes live; we&apos;ll notify you when it&apos;s approved.
        </p>
        <div className="flex gap-2">
          <Link href="/brand/campaigns" className={btn.secondary}>View campaigns</Link>
          <button onClick={() => { setD(empty); setStep(0); setSubmitted(false); setRulesOk(false); }} className={btn.inverse}>Create another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <div className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold text-page-text tracking-display">New campaign</h2>
        <ol className="flex gap-1.5" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 flex-col gap-1.5">
              <button
                type="button"
                disabled={i > step}
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className={`h-1 rounded-full transition-colors ${i <= step ? "bg-accent" : "bg-fg/10"}`}
                aria-label={`Step ${i + 1}: ${s}`}
              />
              <span className={`text-xs ${i === step ? "font-semibold text-page-text" : "text-page-text-muted"} max-sm:hidden`}>{i + 1}. {s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_328px]">
        <Card className="flex flex-col gap-4 p-5">
          {step === 0 && (
            <>
              <Field label="Campaign title" error={err("title")}>
                <input className={inputCls} value={d.title} maxLength={80} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Afrobeats Summer Drop — clip the hook" />
              </Field>
              <fieldset className="flex flex-col gap-1.5">
                <legend className="mb-1.5 text-[13px] font-medium text-page-text">Campaign type</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {CAMPAIGN_TYPES.map((t) => (
                    <label key={t.value} className={`flex cursor-pointer flex-col gap-0.5 rounded-xl border p-3 transition-colors ${d.type === t.value ? "border-accent bg-accent/[0.06]" : "border-fg/[0.08] hover:bg-fg/[0.03]"}`}>
                      <input type="radio" name="type" className="sr-only" checked={d.type === t.value} onChange={() => set("type", t.value)} />
                      <span className="text-sm font-semibold text-page-text">{t.label}</span>
                      <span className="text-xs text-page-text-muted">{t.hint}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Category">
                <Select label="Category" value={d.category} onChange={(v) => set("category", v)} options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
              </Field>
              <Field label="Brief" hint="What should creators make? Mention the hook, tone and anything they must show." error={err("brief")}>
                <textarea className={`${inputCls} h-28 resize-none py-2.5`} value={d.brief} maxLength={1200} onChange={(e) => set("brief", e.target.value)} />
              </Field>
              <fieldset>
                <legend className="mb-1.5 text-[13px] font-medium text-page-text">Eligible platforms</legend>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORMS.map((p) => {
                    const on = d.platforms.includes(p);
                    return (
                      <button key={p} type="button" aria-pressed={on} onClick={() => set("platforms", on ? d.platforms.filter((x) => x !== p) : [...d.platforms, p])}
                        className={`flex h-9 items-center gap-1.5 rounded-full ps-2.5 pe-3.5 text-[13px] font-medium transition-colors ${on ? "bg-accent text-white" : "bg-fg/[0.06] text-page-text hover:bg-fg/10"}`}>
                        <PlatformIcon platform={p} className="size-3.5" />{PLATFORM_NAME[p]}
                      </button>
                    );
                  })}
                </div>
                {err("platforms") && <p data-field-error className="mt-1.5 text-xs text-[#dc2626] dark:text-[#f87171]">{err("platforms")}</p>}
              </fieldset>
              <CoverUpload value={cover} onChange={setCover} />
            </>
          )}

          {step === 1 && (
            <>
              <ListEditor label="Do's" items={d.dos} onChange={(v) => set("dos", v)} placeholder="e.g. Hook in the first 2 seconds" />
              <ListEditor label="Don'ts" items={d.donts} onChange={(v) => set("donts", v)} placeholder="e.g. No reposting other creators' clips" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Required hashtag" hint="Optional. We check every post for it.">
                  <input className={inputCls} value={d.hashtag} onChange={(e) => set("hashtag", e.target.value.replace(/\s/g, ""))} placeholder="#SummerDropNG" />
                </Field>
                <Field label={d.type === "music" ? "Sound to use" : "Sound to use (optional)"} error={err("sound")}>
                  <input className={inputCls} value={d.sound} onChange={(e) => set("sound", e.target.value)} placeholder="Song name — artist" />
                </Field>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-[13px] font-medium text-page-text">Asset library</span>
                <p className="-mt-1 text-xs text-page-text-muted">Footage, logos and hook lists creators can download after joining.</p>
                <AssetLinks links={d.links} onChange={(v) => set("links", v)} />
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-fg/15 p-4 text-sm text-page-text-muted hover:bg-fg/[0.03]">
                  <UploadIcon className="size-4" /> Upload files
                  <input type="file" multiple className="sr-only" onChange={(e) => set("files", [...d.files, ...Array.from(e.target.files ?? []).map((f) => f.name)])} />
                </label>
                {d.files.length > 0 && (
                  <ul className="flex flex-col gap-1">
                    {d.files.map((f, i) => (
                      <li key={f + i} className="flex items-center justify-between rounded-lg bg-fg/[0.04] px-3 py-2 text-[13px] text-page-text">
                        <span className="truncate">{f}</span>
                        <button aria-label={`Remove ${f}`} onClick={() => set("files", d.files.filter((_, j) => j !== i))} className="text-page-text-muted hover:text-page-text"><XIcon className="size-3.5" /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Rate per 1,000 views" error={err("rate")} hint="What creators earn per 1K views."><MoneyInput value={d.rate} onChange={(n) => set("rate", n)} /></Field>
                <Field label="Total budget" error={err("budget")}><MoneyInput value={d.budget} onChange={(n) => set("budget", n)} /></Field>
                <Field label="Max payout per creator" error={err("maxPerCreator")}><MoneyInput value={d.maxPerCreator} onChange={(n) => set("maxPerCreator", n)} /></Field>
                <Field label="Max payout per post" error={err("maxPerPost")}><MoneyInput value={d.maxPerPost} onChange={(n) => set("maxPerPost", n)} /></Field>
                <Field label="Views before a post is paid" hint="Low thresholds attract more new creators.">
                  <Select label="Views before a post is paid" value={d.minViews} onChange={(v) => set("minViews", v)} options={[500, 1000, 1500, 2500, 5000].map((v) => ({ value: v, label: `${v.toLocaleString("en-NG")} views` }))} />
                </Field>
                <div />
                <Field label="Start date" error={err("start")}><DatePicker label="Start date" value={d.start} min={today} onChange={(v) => set("start", v)} /></Field>
                <Field label="End date"><DatePicker label="End date" value={d.end} min={d.start || today} onChange={(v) => set("end", v)} /></Field>
              </div>
              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-fg/[0.03] p-3">
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-page-text">Auto-approve posts that pass every check</span>
                  <span className="text-xs text-page-text-muted">Hashtag, sound, original upload and posting date. Shown to creators as &ldquo;Fast review&rdquo;.</span>
                </span>
                <input type="checkbox" checked={d.autoApprove} onChange={(e) => set("autoApprove", e.target.checked)} className="mt-1 size-4 accent-[#7C3AED]" />
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-accent/[0.06] p-3 text-sm sm:grid-cols-3">
                <Estimate label="Estimated views" value={views(estViews)} />
                <Estimate label="Creators at full cap" value={d.maxPerCreator ? String(Math.floor(d.budget / d.maxPerCreator)) : "—"} />
                <Estimate label="Posts at full cap" value={d.maxPerPost ? String(Math.floor(d.budget / d.maxPerPost)) : "—"} />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <Row k="Title" v={d.title} />
                <Row k="Type" v={CAMPAIGN_TYPES.find((t) => t.value === d.type)?.label ?? ""} />
                <Row k="Platforms" v={d.platforms.map((p) => PLATFORM_NAME[p]).join(", ")} />
                <Row k="Rate" v={`${nairaFull(d.rate)} per 1K views`} />
                <Row k="Caps" v={`${naira(d.maxPerCreator)} / creator · ${naira(d.maxPerPost)} / post`} />
                <Row k="Dates" v={`${prettyDate(d.start)} → ${prettyDate(d.end)}`} />
              </dl>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1.5 text-[13px] font-medium text-page-text">Fund {nairaFull(d.budget)}</legend>
                <PayOption id="wallet" method={pay} setMethod={setMethod} disabled={walletShort} title="From wallet" sub={walletShort ? `Balance ${nairaFull(business.wallet)} isn't enough` : `Balance ${nairaFull(business.wallet)}`} />
                <PayOption id="card" method={pay} setMethod={setMethod} title="Debit card" sub="Verve, Mastercard or Visa via Paystack" />
                <PayOption id="transfer" method={pay} setMethod={setMethod} title="Bank transfer" sub={`${virtualAccount.bank} · ${virtualAccount.number}`} />
                <PayOption id="ussd" method={pay} setMethod={setMethod} title="USSD" sub="Dial your bank's code to pay" />
                <p className="text-xs text-page-text-muted">The budget is held by our payment provider and only released to creators for approved views. Anything unspent returns to your wallet when the campaign ends.</p>
              </fieldset>

              <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-page-text">
                <input type="checkbox" checked={rulesOk} onChange={(e) => setRulesOk(e.target.checked)} className="mt-0.5 size-4 accent-[#7C3AED]" />
                This campaign doesn&apos;t promote gambling, adult content, political messaging or anything illegal.
              </label>
              {err("rules") && <p data-field-error className="-mt-2 text-xs text-[#dc2626] dark:text-[#f87171]">{err("rules")}</p>}
            </>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-fg/[0.06] pt-4">
            {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className={btn.secondary}>Back</button> : <Link href="/brand/campaigns" className={btn.secondary}>Cancel</Link>}
            <button type="button" onClick={next} className={btn.primary}>
              {step < STEPS.length - 1 ? "Continue" : pay === "wallet" ? `Pay ${naira(d.budget)} & submit` : `Continue to pay ${naira(d.budget)}`}
            </button>
          </div>
        </Card>

        <aside className="flex flex-col gap-2 lg:sticky lg:top-20">
          <span className="text-xs font-medium text-page-text-muted">Preview on Discover</span>
          <div className="pointer-events-none [&_a]:!w-full">
            <CampaignCard c={preview} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function ListEditor({ label, items, onChange, placeholder }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-page-text">{label}</span>
      {items.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input className={inputCls} value={v} placeholder={placeholder} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
          {items.length > 1 && (
            <button type="button" aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))} className="grid size-10 shrink-0 place-items-center rounded-xl text-page-text-muted hover:bg-fg/[0.06]"><XIcon className="size-4" /></button>
          )}
        </div>
      ))}
      {items.length < 8 && (
        <button type="button" onClick={() => onChange([...items, ""])} className="flex items-center gap-1.5 self-start text-[13px] font-medium text-accent-700 dark:text-accent-400">
          <PlusIcon className="size-3.5" /> Add another
        </button>
      )}
    </div>
  );
}

function AssetLinks({ links, onChange }: { links: string[]; onChange: (v: string[]) => void }) {
  const [v, setV] = useState("");
  const valid = /^https?:\/\/\S+\.\S+/.test(v.trim());
  return (
    <>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <LinkIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-page-text-muted" />
          <input className={`${inputCls} ps-9`} value={v} onChange={(e) => setV(e.target.value)} placeholder="Paste a Google Drive or Dropbox link"
            onKeyDown={(e) => { if (e.key === "Enter" && valid) { e.preventDefault(); onChange([...links, v.trim()]); setV(""); } }} />
        </div>
        <button type="button" disabled={!valid} onClick={() => { onChange([...links, v.trim()]); setV(""); }} className={btn.secondary}>Add</button>
      </div>
      {links.map((l, i) => (
        <div key={l + i} className="flex items-center justify-between rounded-lg bg-fg/[0.04] px-3 py-2 text-[13px] text-page-text">
          <span className="truncate">{l}</span>
          <button aria-label="Remove link" onClick={() => onChange(links.filter((_, j) => j !== i))} className="text-page-text-muted hover:text-page-text"><XIcon className="size-3.5" /></button>
        </div>
      ))}
    </>
  );
}

function Estimate({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-page-text-muted">{label}</span>
      <span className="font-semibold text-page-text">{value}</span>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-page-text-muted">{k}</dt>
      <dd className="font-medium text-page-text">{v || "—"}</dd>
    </div>
  );
}

type Method = "wallet" | "card" | "transfer" | "ussd";
function PayOption({ id, method, setMethod, title, sub, disabled }: { id: Method; method: Method; setMethod: (m: Method) => void; title: string; sub: string; disabled?: boolean }) {
  return (
    <label className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${method === id && !disabled ? "border-accent bg-accent/[0.06]" : "border-fg/[0.08] hover:bg-fg/[0.03]"}`}>
      <input type="radio" name="pay" disabled={disabled} checked={method === id && !disabled} onChange={() => setMethod(id)} className="size-4 accent-[#7C3AED]" />
      <span className="flex flex-col">
        <span className="text-sm font-medium text-page-text">{title}</span>
        <span className="text-xs text-page-text-muted">{sub}</span>
      </span>
    </label>
  );
}

/* ---------- Cover image: drop or pick a picture for the campaign card and page ---------- */

type Cover = { url: string; name: string };
const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];
const COVER_MAX = 5 * 1024 * 1024;

function CoverUpload({ value, onChange }: { value: Cover | null; onChange: (c: Cover | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Free the browser's copy of the old picture when it is replaced or the builder closes
  useEffect(() => () => { if (value) URL.revokeObjectURL(value.url); }, [value]);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!COVER_TYPES.includes(file.type)) return setError("Use a JPG, PNG or WebP image.");
    if (file.size > COVER_MAX) return setError("That image is over 5 MB. Try a smaller one.");
    setError(null);
    onChange({ url: URL.createObjectURL(file), name: file.name });
  };

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-page-text">Cover image</p>
      <input ref={input} type="file" accept={COVER_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden
        onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      {value ? (
        <div className="flex items-center gap-3 rounded-2xl bg-fg/[0.04] p-2.5">
          <span className="h-[66px] w-[150px] shrink-0 rounded-xl bg-thumb-bg" style={{ background: `center / cover no-repeat url("${value.url}")` }} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm font-medium text-page-text">{value.name}</span>
            <span className="text-xs text-page-text-muted">Shown on your campaign card and page</span>
          </span>
          <span className="flex shrink-0 gap-1.5 max-sm:flex-col">
            <button type="button" onClick={() => input.current?.click()} className="h-8 rounded-full bg-fg/[0.07] px-3 text-[13px] font-semibold text-page-text transition-colors hover:bg-fg/10">Replace</button>
            <button type="button" onClick={() => onChange(null)} aria-label="Remove cover image" className="grid size-8 place-items-center rounded-full text-page-text-muted transition-colors hover:bg-fg/[0.07] hover:text-page-text max-sm:w-full"><XIcon className="size-4" /></button>
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}
          className={`flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-center transition-colors ${over ? "border-accent bg-accent/[0.06]" : "border-fg/15 bg-fg/[0.02] hover:border-fg/30 hover:bg-fg/[0.04]"}`}
        >
          <span className="grid size-10 place-items-center rounded-full bg-accent/12 text-accent-700 dark:text-accent-400"><UploadIcon className="size-5" /></span>
          <span className="text-sm font-semibold text-page-text">Drop an image here or <span className="text-accent-700 dark:text-accent-400">browse</span></span>
          <span className="text-xs text-page-text-muted">Landscape works best, at least 1200 × 600. JPG, PNG or WebP, up to 5 MB.</span>
        </button>
      )}
      {error && <p data-field-error className="mt-1.5 text-xs text-[#dc2626] dark:text-[#f87171]">{error}</p>}
    </div>
  );
}
