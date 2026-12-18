"use client";

import Link from "next/link";
import { useState } from "react";
import { rateText, thumbBg } from "@/components/campaign-card";
import { BudgetBar, Card, CreatorAvatar, Dialog, Field, MoneyInput, StatusPill, btn } from "@/components/brand-ui";
import { DownloadIcon, PauseIcon, PlatformIcon, PlayIcon, PlusIcon } from "@/components/icons";
import { ReviewQueue } from "@/components/review-queue";
import { DatePicker, prettyDate } from "@/components/pickers";
import { Segments } from "@/components/segments";
import { naira, nairaFull, views } from "@/lib/format";
import { business, CAMPAIGN_TYPES, ecpm, topCreators, type CampaignStatus, type OwnedCampaign } from "@/lib/owner";

type Tab = "overview" | "review" | "settings";

export function CampaignManage({ campaign }: { campaign: OwnedCampaign }) {
  const [c, setC] = useState(campaign);
  const [tab, setTab] = useState<Tab>("overview");
  const [dialog, setDialog] = useState<null | "topup" | "extend" | "end">(null);
  const [topup, setTopup] = useState(1_000_000);
  const [endDate, setEndDate] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2600); };

  const remaining = Math.max(0, c.budget - c.paid - c.pending);
  const canToggle = c.status === "live" || c.status === "paused";
  const setStatus = (status: CampaignStatus) => { setC((x) => ({ ...x, status })); flash(status === "paused" ? "Campaign paused — no new submissions" : status === "live" ? "Campaign is live again" : "Campaign ended"); };

  const exportCsv = () => {
    const rows = [["creator", "views", "earned_ngn", "posts"], ...topCreators.map((t) => [t.handle, t.views, t.earned, t.posts])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${c.id}-creators.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const max = Math.max(1, ...c.daily);

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <Link href="/brand/campaigns" className="self-start text-[13px] font-medium text-page-text-muted hover:text-page-text">← Campaigns</Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="size-14 shrink-0 rounded-2xl" style={{ background: thumbBg(c) }} />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-xl font-semibold text-page-text tracking-display">{c.title}</h2>
              <StatusPill status={c.status} />
            </div>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-page-text-muted">
              <span>{CAMPAIGN_TYPES.find((t) => t.value === c.type)?.label}</span>
              <span aria-hidden>·</span>
              <span className="font-semibold text-money">{rateText(c.rate)}/1K</span>
              <span aria-hidden>·</span>
              <span className="flex items-center gap-1">{c.platforms.map((p) => <PlatformIcon key={p} platform={p} className="size-3" />)}</span>
              <span aria-hidden>·</span>
              <span>{c.startDate} – {c.endDate}</span>
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canToggle && (
            <button onClick={() => setStatus(c.status === "live" ? "paused" : "live")} className={btn.secondary}>
              {c.status === "live" ? <><PauseIcon className="size-4" />Pause</> : <><PlayIcon className="size-4" />Resume</>}
            </button>
          )}
          {c.status !== "ended" && <button onClick={() => setDialog("extend")} className={btn.secondary}>Extend</button>}
          {c.status !== "ended" && <button onClick={() => setDialog("topup")} className={btn.primary}><PlusIcon className="size-4" />Top up</button>}
        </div>
      </div>

      {c.status === "in_review" && (
        <div className="rounded-xl bg-[#3b82f6]/10 px-4 py-3 text-[13px] text-page-text">
          Our team is checking this campaign against the content rules. It usually takes under 24 hours; creators can&apos;t see it until it&apos;s approved.
        </div>
      )}

      <div className="scrollbar-hide min-w-0 max-w-full overflow-x-auto">
      <Segments label="Campaign sections" value={tab} onChange={setTab} options={[
        { value: "overview", label: "Overview" },
        { value: "review", label: "Review", count: c.counts.pending },
        { value: "settings", label: "Settings" },
      ]} />
      </div>

      {tab === "overview" && (
        <>
          <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[13px] text-page-text-muted">Budget</span>
              <span className="text-sm text-page-text-muted"><span className="text-lg font-semibold text-page-text">{nairaFull(c.paid + c.pending)}</span> of {nairaFull(c.budget)}</span>
            </div>
            <BudgetBar paid={c.paid} pending={c.pending} budget={c.budget} />
            {remaining < c.budget * 0.15 && c.status !== "ended" && (
              <p className="text-xs text-[#b45309] dark:text-[#fbbf24]">Under 15% of the budget is left. Top up to keep the campaign running; it pauses automatically when the budget runs out.</p>
            )}
          </Card>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <Metric label="Views" value={views(c.views)} />
            <Metric label="Spend" value={naira(c.paid + c.pending)} />
            <Metric label="Effective CPM" value={c.views ? nairaFull(ecpm(c)) : "—"} />
            <Metric label="Creators" value={String(c.creators)} />
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-page-text tracking-display">Views, last 14 days</h3>
                <span className="text-xs text-page-text-muted">{views(c.daily.reduce((a, b) => a + b, 0))} total</span>
              </div>
              <div className="flex h-40 items-end gap-1.5" role="img" aria-label="Daily views bar chart">
                {c.daily.map((v, i) => (
                  <div key={i} className="group relative flex h-full flex-1 items-end">
                    <div className="w-full rounded-t-md bg-accent/70 transition-colors group-hover:bg-accent" style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />
                    <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-md bg-inverse px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-inverse-text group-hover:block">{views(v)}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-fg/[0.06] pt-3 text-xs">
                <Count label="Approved" n={c.counts.approved} cls="text-money" />
                <Count label="Waiting" n={c.counts.pending} cls="text-accent-700 dark:text-accent-400" />
                <Count label="Rejected" n={c.counts.rejected} cls="text-[#dc2626] dark:text-[#f87171]" />
              </div>
            </Card>

            <Card className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-page-text tracking-display">Top creators</h3>
                <button onClick={exportCsv} className="flex items-center gap-1 text-[13px] font-medium text-page-text-muted hover:text-page-text"><DownloadIcon className="size-3.5" />CSV</button>
              </div>
              {c.views === 0 ? (
                <p className="py-6 text-center text-xs text-page-text-muted">No views yet.</p>
              ) : (
                topCreators.map((t, i) => (
                  <div key={t.handle} className="flex items-center gap-2.5 py-1">
                    <span className="w-4 text-xs text-page-text-muted">{i + 1}</span>
                    <CreatorAvatar hue={t.hue} size={24} />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-page-text">{t.handle}</span>
                    <span className="text-xs text-page-text-muted">{views(t.views)}</span>
                    <span className="w-16 text-end text-xs font-medium text-money">{naira(t.earned)}</span>
                  </div>
                ))
              )}
            </Card>
          </div>
        </>
      )}

      {tab === "review" && <ReviewQueue campaignId={c.id} />}

      {tab === "settings" && (
        <Card className="flex flex-col gap-4">
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <Info k="Rate" v={`${rateText(c.rate)} per 1K views`} />
            <Info k="Paid after" v={`${c.minViewsToPay.toLocaleString("en-NG")} views`} />
            <Info k="Max per creator" v={nairaFull(c.maxPerCreator)} />
            <Info k="Max per post" v={nairaFull(c.maxPerPost)} />
            <Info k="Required hashtag" v={c.rules.hashtag ?? "None"} />
            <Info k="Sound" v={c.rules.sound ?? "Any"} />
          </dl>
          <div className="grid gap-4 sm:grid-cols-2">
            <RuleList title="Do's" items={c.rules.dos} />
            <RuleList title="Don'ts" items={c.rules.donts} />
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-fg/[0.03] p-3">
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-page-text">Auto-approve posts that pass every check</span>
              <span className="text-xs text-page-text-muted">You can still reject them later if something slips through.</span>
            </span>
            <input type="checkbox" checked={c.autoApprove} onChange={(e) => { setC((x) => ({ ...x, autoApprove: e.target.checked })); flash(e.target.checked ? "Auto-approve on" : "Auto-approve off"); }} className="size-4 accent-[#7C3AED]" />
          </label>
          {c.status !== "ended" && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-fg/[0.06] pt-4">
              <span className="text-xs text-page-text-muted">Ending stops new submissions. Approved views are still paid and {naira(remaining)} returns to your wallet.</span>
              <button onClick={() => setDialog("end")} className={btn.danger}>End campaign</button>
            </div>
          )}
        </Card>
      )}

      <Dialog open={dialog === "topup"} onClose={() => setDialog(null)} title="Top up budget"
        footer={<><button onClick={() => setDialog(null)} className={btn.secondary}>Cancel</button>
          <button disabled={topup < 50_000 || topup > business.wallet} onClick={() => { setC((x) => ({ ...x, budget: x.budget + topup })); setDialog(null); flash(`${naira(topup)} added to the budget`); }} className={btn.primary}>Add {naira(topup)}</button></>}>
        <div className="flex flex-col gap-3">
          <Field label="Amount" hint={`From your wallet (${nairaFull(business.wallet)} available). Minimum ₦50,000.`} error={topup > business.wallet ? "That's more than your wallet balance." : undefined}>
            <MoneyInput value={topup} onChange={setTopup} />
          </Field>
          <div className="flex gap-1.5">
            {[500_000, 1_000_000, 2_500_000].map((n) => (
              <button key={n} onClick={() => setTopup(n)} className={`h-8 rounded-full px-3 text-[13px] font-medium ${topup === n ? "bg-accent text-white" : "bg-fg/[0.06] text-page-text hover:bg-fg/10"}`}>{naira(n)}</button>
            ))}
          </div>
          <p className="text-xs text-page-text-muted">New budget: <span className="font-medium text-page-text">{nairaFull(c.budget + topup)}</span> · about {views(c.rate.kind === "fixed" ? (topup / c.rate.perK) * 1000 : 0)} more views.</p>
          <Link href="/brand/wallet" className="text-xs font-medium text-accent-700 dark:text-accent-400">Need more? Add funds to your wallet</Link>
        </div>
      </Dialog>

      <Dialog open={dialog === "extend"} onClose={() => setDialog(null)} title="Extend campaign"
        footer={<><button onClick={() => setDialog(null)} className={btn.secondary}>Cancel</button>
          <button disabled={!endDate} onClick={() => { setC((x) => ({ ...x, endDate: prettyDate(endDate) })); setDialog(null); flash("End date updated"); }} className={btn.primary}>Save</button></>}>
        <Field label="New end date" hint={`Currently ends ${c.endDate}.`}>
          <DatePicker label="New end date" value={endDate} min={new Date().toISOString().slice(0, 10)} onChange={setEndDate} />
        </Field>
      </Dialog>

      <Dialog open={dialog === "end"} onClose={() => setDialog(null)} title="End this campaign?"
        footer={<><button onClick={() => setDialog(null)} className={btn.secondary}>Keep running</button>
          <button onClick={() => { setStatus("ended"); setDialog(null); }} className={btn.inverse}>End campaign</button></>}>
        <p className="text-sm text-page-text-muted">Creators can&apos;t submit new clips. Approved and pending views are still paid, and the unspent {nairaFull(remaining)} goes back to your wallet. This can&apos;t be undone.</p>
      </Dialog>

      {toast && <div role="status" className="fixed inset-x-0 bottom-24 z-[70] mx-auto w-fit rounded-full bg-inverse px-4 py-2 text-sm font-medium text-inverse-text shadow-lg md:bottom-8">{toast}</div>}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface flex flex-col gap-1 rounded-2xl p-3">
      <span className="text-xs text-page-text-muted">{label}</span>
      <span className="text-lg font-semibold leading-none text-page-text tracking-display">{value}</span>
    </div>
  );
}

function Count({ label, n, cls }: { label: string; n: number; cls: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-page-text-muted">{label}</span>
      <span className={`text-base font-semibold ${cls}`}>{n.toLocaleString("en-NG")}</span>
    </div>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-page-text-muted">{k}</dt>
      <dd className="font-medium text-page-text">{v}</dd>
    </div>
  );
}

function RuleList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-page-text">{title}</span>
      {items.length ? (
        <ul className="flex list-disc flex-col gap-1 ps-4 text-[13px] text-page-text-muted">{items.map((x) => <li key={x}>{x}</li>)}</ul>
      ) : (
        <span className="text-[13px] text-page-text-muted">None set</span>
      )}
    </div>
  );
}
