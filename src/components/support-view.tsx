"use client";

import { useEffect, useMemo, useState } from "react";
import { btn, inputCls } from "@/components/brand-styles";
import { ChatIcon, CheckIcon, ChevronDownIcon, SearchIcon, TelegramIcon } from "@/components/icons";
import { Select } from "@/components/pickers";
import { BRAND_NAME } from "@/lib/brand";

type Topic = "payouts" | "clips" | "rejections" | "account";
const TOPICS: { value: Topic; label: string }[] = [
  { value: "payouts", label: "Getting paid" },
  { value: "clips", label: "Posting clips" },
  { value: "rejections", label: "Rejections" },
  { value: "account", label: "Account" },
];

const FAQ: { topic: Topic; q: string; a: string }[] = [
  { topic: "payouts", q: "When do I get paid?", a: "Views on approved clips are counted every few hours. Money moves to your balance when the brand's review window closes (usually 3 days), and you can withdraw it straight away." },
  { topic: "payouts", q: "Why do I need to verify my identity?", a: "Nigerian rules require a one-time ID check before money can be sent to you. It runs on our payments partner's page with your NIN or BVN and a selfie. We only receive the result." },
  { topic: "payouts", q: "How much does a withdrawal cost?", a: "Withdrawals of ₦5,000 or more are free. Smaller ones cost ₦50. The minimum is ₦1,000." },
  { topic: "payouts", q: "My withdrawal failed. What now?", a: "The money goes back to your balance automatically. The usual cause is a name mismatch between your verified ID and your bank account; check it in Finance and try again." },
  { topic: "clips", q: "How do I submit a clip?", a: "Join a campaign, post the clip on an account you've connected, then paste the post link in the campaign. It must use the required hashtag or sound and be posted after you joined." },
  { topic: "clips", q: "Which views count?", a: "Views after you submit, on public posts, from the platforms the campaign allows. Views from bots or view-buying services are removed and can get your account banned." },
  { topic: "clips", q: "What are drafts?", a: "UGC campaigns ask you to send your video to the brand first. Once they approve it in Drafts, you post it and submit the link." },
  { topic: "rejections", q: "Why was my clip rejected?", a: "The reason is on the clip in Submissions. Common ones: missing hashtag, reposting someone else's video, or a watermark from another app. Fix it, re-post, and submit the new link." },
  { topic: "rejections", q: "I think a rejection was wrong", a: "Send us a request below with the post link. We review disputes within 2 working days and can overturn the brand's decision." },
  { topic: "account", q: "Can I be a creator and a brand?", a: "Yes. Use \"Add a brand account\" in the account menu; you'll switch between both sides from the same login." },
  { topic: "account", q: "How do I change my email?", a: "Go to Settings → Profile. We'll send a code to the new address to confirm it." },
];

type Ticket = { id: string; topic: Topic; subject: string; status: "open" | "answered" | "closed"; updated: string };
const SEED: Ticket[] = [
  { id: "4821", topic: "rejections", subject: "Skit compilation rejected for watermark", status: "answered", updated: "2 days ago" },
  { id: "4677", topic: "payouts", subject: "Withdrawal on 21 Nov failed", status: "closed", updated: "3 weeks ago" },
];

export function SupportView() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [openQ, setOpenQ] = useState<string | null>(null);
  const [tickets, setTickets] = useState(SEED);
  const [form, setForm] = useState({ topic: "payouts" as Topic, subject: "", link: "", message: "" });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  // Deep link: /support#payouts opens that section
  useEffect(() => {
    const h = window.location.hash.slice(1) as Topic;
    if (TOPICS.some((t) => t.value === h)) {
      setTopic(h);
      document.getElementById("faq")?.scrollIntoView();
    }
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ.filter((f) => (topic === "all" || f.topic === topic) && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q)));
  }, [query, topic]);

  const formErrors = { subject: form.subject.trim().length < 4, message: form.message.trim().length < 20 };
  const submit = () => {
    setTried(true);
    if (formErrors.subject || formErrors.message) return;
    const id = String(4900 + tickets.length);
    setTickets([{ id, topic: form.topic, subject: form.subject.trim(), status: "open", updated: "Just now" }, ...tickets]);
    setForm({ topic: form.topic, subject: "", link: "", message: "" });
    setTried(false);
    setSent(id);
  };

  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-5">
      <section className="flex flex-col gap-4 rounded-2xl p-6 text-white" style={{ background: "radial-gradient(90% 90% at 100% 0%, #a855f7 0%, transparent 55%), linear-gradient(135deg, #2a1446, #5b21b6)" }}>
        <h2 className="text-2xl font-semibold tracking-display">How can we help?</h2>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-white/60" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: withdrawal, hashtag, rejected…" aria-label="Search help"
            className="h-11 w-full rounded-full border border-white/15 bg-white/10 ps-10 pe-4 text-sm text-white outline-none backdrop-blur placeholder:text-white/60 focus:border-white/40 focus:bg-white/15" />
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-3">
        <ContactCard icon={<ChatIcon className="size-5" />} title="Message us" sub="Replies within a day, Mon–Sat" tone="bg-accent/10 text-accent-700 dark:text-accent-400" onClick={() => document.getElementById("request")?.scrollIntoView({ behavior: "smooth" })} />
        <ContactCard icon={<TelegramIcon className="size-5" />} title="Creator community" sub="Tips and campaign alerts on Telegram" tone="bg-[#229ED9]/12 text-[#1a7fb0] dark:text-[#5cc0ee]" href="/settings" />
        <ContactCard icon={<span className="text-base font-semibold">@</span>} title="Email" sub={`help@${BRAND_NAME.toLowerCase()}.ng · replies in 24h`} tone="bg-fg/[0.06] text-page-text" href={`mailto:help@${BRAND_NAME.toLowerCase()}.ng`} />
      </div>

      <section id="faq" className="flex scroll-mt-20 flex-col gap-3">
        <h3 className="text-[17px] font-semibold text-page-text tracking-display">Common questions</h3>
        <div className="scrollbar-hide -mx-4 flex gap-1.5 overflow-x-auto px-4">
          {[{ value: "all" as const, label: "All" }, ...TOPICS].map((t) => (
            <button key={t.value} aria-pressed={topic === t.value} onClick={() => setTopic(t.value)}
              className={`h-8 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors ${topic === t.value ? "bg-inverse text-inverse-text" : "bg-fg/[0.06] text-page-text hover:bg-fg/10"}`}>{t.label}</button>
          ))}
        </div>
        <ul className="flex flex-col overflow-hidden rounded-2xl bg-card-bg shadow-[0_0_0_1px_var(--border)]">
          {results.map((f, i) => {
            const open = openQ === f.q;
            return (
              <li key={f.q} className={i ? "border-t border-fg/[0.06]" : ""}>
                <button aria-expanded={open} onClick={() => setOpenQ(open ? null : f.q)} className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start text-sm font-medium text-page-text hover:bg-fg/[0.02]">
                  {f.q}
                  <ChevronDownIcon className={`size-4 shrink-0 text-page-text-muted transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && <p className="px-4 pb-4 text-[13px] leading-relaxed text-page-text-muted">{f.a}</p>}
              </li>
            );
          })}
          {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-page-text-muted">No answers match &ldquo;{query}&rdquo;. Send us a request below.</li>}
        </ul>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section id="request" className="flex scroll-mt-20 flex-col gap-3 rounded-2xl bg-card-bg p-4 shadow-[0_0_0_1px_var(--border)]">
          <h3 className="text-[15px] font-semibold text-page-text tracking-display">Send a request</h3>
          {sent ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <span className="grid size-11 place-items-center rounded-full bg-money/10 text-money"><CheckIcon className="size-5" /></span>
              <span className="text-sm font-semibold text-page-text">Request #{sent} sent</span>
              <span className="text-xs text-page-text-muted">We&apos;ll reply by email and here, usually within a day.</span>
              <button onClick={() => setSent(null)} className={`${btn.secondary} mt-2`}>Send another</button>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-page-text">Topic</span>
                  <Select label="Topic" value={form.topic} onChange={(v) => setForm({ ...form, topic: v })} options={TOPICS} />
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-page-text">Post link <span className="font-normal text-page-text-muted">(optional)</span></span>
                  <input className={inputCls} value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://…" />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-page-text">Subject</span>
                <input className={inputCls} value={form.subject} maxLength={80} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Withdrawal hasn't arrived" />
                {tried && formErrors.subject && <span className="text-xs text-[#dc2626] dark:text-[#f87171]">Add a short subject.</span>}
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-page-text">What happened?</span>
                <textarea className={`${inputCls} h-28 resize-none py-2.5`} value={form.message} maxLength={1500} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Include dates, amounts and anything you've tried." />
                {tried && formErrors.message && <span className="text-xs text-[#dc2626] dark:text-[#f87171]">Tell us a bit more (at least 20 characters).</span>}
              </label>
              <button onClick={submit} className={`${btn.primary} self-end`}>Send request</button>
            </>
          )}
        </section>

        <section className="flex flex-col gap-2 rounded-2xl bg-card-bg p-2 shadow-[0_0_0_1px_var(--border)]">
          <h3 className="px-2 pt-2 text-[15px] font-semibold text-page-text tracking-display">Your requests</h3>
          <ul className="flex flex-col">
            {tickets.map((t) => (
              <li key={t.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-page-text">{t.subject}</span>
                  <span className="text-xs text-page-text-muted">#{t.id} · {TOPICS.find((x) => x.value === t.topic)?.label} · {t.updated}</span>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${t.status === "answered" ? "bg-accent/15 text-accent-700 dark:text-accent-400" : t.status === "open" ? "bg-[#3b82f6]/10 text-[#2563eb] dark:text-[#60a5fa]" : "bg-fg/[0.06] text-page-text-muted"}`}>
                  {t.status === "answered" ? "New reply" : t.status === "open" ? "Open" : "Closed"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function ContactCard({ icon, title, sub, tone, href, onClick }: { icon: React.ReactNode; title: string; sub: string; tone: string; href?: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}>{icon}</span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold text-page-text">{title}</span>
        <span className="truncate text-xs text-page-text-muted">{sub}</span>
      </span>
    </>
  );
  const cls = "flex items-center gap-3 rounded-2xl bg-card-bg p-3 text-start shadow-[0_0_0_1px_var(--border)] transition-colors hover:bg-fg/[0.02]";
  return href ? <a href={href} className={cls}>{inner}</a> : <button onClick={onClick} className={cls}>{inner}</button>;
}
