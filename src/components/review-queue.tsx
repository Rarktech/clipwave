"use client";

import { useState } from "react";
import { rateText } from "@/components/campaign-card";
import { CreatorAvatar, Dialog, btn, inputCls } from "@/components/brand-ui";
import { CheckIcon, PlatformIcon, XIcon } from "@/components/icons";
import { Segments } from "@/components/segments";
import { Select } from "@/components/pickers";
import { nairaFull, views } from "@/lib/format";
import { getOwnedCampaign, ownedCampaigns, REJECT_REASONS, reviewQueue, type ReviewItem, type ReviewStatus } from "@/lib/owner";

/** Estimated payout for a post: views × rate, capped per post, zero below the paid-views threshold */
function payoutFor(r: ReviewItem) {
  const c = getOwnedCampaign(r.campaignId);
  if (!c || r.views < c.minViewsToPay) return 0;
  const perK = c.rate.kind === "fixed" ? c.rate.perK : c.rate.kind === "range" ? c.rate.minPerK : c.rate.nigeriaPerK;
  return Math.min(c.maxPerPost, (r.views / 1000) * perK);
}

export function ReviewQueue({ campaignId }: { campaignId?: string }) {
  const [items, setItems] = useState<ReviewItem[]>(() => reviewQueue.filter((r) => !campaignId || r.campaignId === campaignId));
  const [tab, setTab] = useState<ReviewStatus>("pending");
  const [camp, setCamp] = useState<string>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [rejecting, setRejecting] = useState<string[] | null>(null);
  const [reason, setReason] = useState(REJECT_REASONS[0]);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const visible = items.filter((r) => r.status === tab && (camp === "all" || r.campaignId === camp));
  const count = (s: ReviewStatus) => items.filter((r) => r.status === s && (camp === "all" || r.campaignId === camp)).length;
  const allOn = visible.length > 0 && visible.every((r) => selected.includes(r.id));

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2600); };
  const decide = (ids: string[], status: ReviewStatus, why?: string) => {
    setItems((xs) => xs.map((r) => (ids.includes(r.id) ? { ...r, status, reason: why } : r)));
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    flash(`${ids.length} ${ids.length === 1 ? "clip" : "clips"} ${status}`);
  };
  const confirmReject = () => {
    if (!rejecting) return;
    decide(rejecting, "rejected", note.trim() ? `${reason}: ${note.trim()}` : reason);
    setRejecting(null);
    setNote("");
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="scrollbar-hide min-w-0 max-w-full overflow-x-auto">
        <Segments
          label="Review status"
          value={tab}
          onChange={(v) => { setTab(v); setSelected([]); }}
          options={[
            { value: "pending", label: "To review", count: count("pending") },
            { value: "approved", label: "Approved", count: count("approved") },
            { value: "rejected", label: "Rejected", count: count("rejected") },
          ]}
        />
        </div>
        {!campaignId && (
          <Select size="sm" label="Filter by campaign" value={camp} onChange={(v) => { setCamp(v); setSelected([]); }} className="h-9! max-w-[260px] text-[13px]!"
            options={[{ value: "all", label: "All campaigns" }, ...ownedCampaigns.filter((c) => c.counts.pending + c.counts.approved > 0).map((c) => ({ value: c.id, label: c.title }))]} />
        )}
      </div>

      {tab === "pending" && visible.length > 0 && (
        <div className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-fg/[0.03] px-3 py-1.5">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-page-text">
            <input type="checkbox" checked={allOn} onChange={() => setSelected(allOn ? [] : visible.map((r) => r.id))} className="size-4 accent-[#7C3AED]" />
            {selected.length ? `${selected.length} selected` : "Select all"}
          </label>
          {selected.length > 0 && (
            <div className="flex gap-1.5">
              <button onClick={() => setRejecting(selected)} className={`${btn.danger} h-8 px-3`}>Reject</button>
              <button onClick={() => decide(selected, "approved")} className={`${btn.primary} h-8 px-3`}>Approve {selected.length}</button>
            </div>
          )}
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {visible.map((r) => {
          const c = getOwnedCampaign(r.campaignId);
          const failed = r.checks.filter((k) => !k.ok).length;
          return (
            <li key={r.id} className="flex flex-col gap-3 rounded-2xl bg-card-bg p-3 shadow-[0_0_0_1px_var(--border)] sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                {tab === "pending" && (
                  <input type="checkbox" aria-label={`Select ${r.creator.handle}`} checked={selected.includes(r.id)}
                    onChange={() => setSelected((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))}
                    className="mt-3 size-4 shrink-0 accent-[#7C3AED]" />
                )}
                {/* Clip thumbnail placeholder (9:16) */}
                <span className="relative grid h-[72px] w-[44px] shrink-0 place-items-center overflow-hidden rounded-lg text-white" style={{ background: c ? `linear-gradient(160deg, ${c.thumb[0]}, ${c.thumb[1]})` : undefined }}>
                  <PlatformIcon platform={r.platform} className="size-4 opacity-90" />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <CreatorAvatar hue={r.creator.hue} size={18} />
                    <span className="truncate text-sm font-semibold text-page-text">{r.creator.handle}</span>
                    <span className="shrink-0 text-xs text-page-text-muted">{views(r.creator.followers)} followers</span>
                    {r.creator.strikes > 0 && <span className="shrink-0 rounded-full bg-[#f59e0b]/12 px-1.5 text-[11px] font-semibold text-[#b45309] dark:text-[#fbbf24]">{r.creator.strikes} strike{r.creator.strikes > 1 ? "s" : ""}</span>}
                  </div>
                  <p className="line-clamp-1 text-[13px] text-page-text">{r.caption}</p>
                  {!campaignId && <span className="truncate text-xs text-page-text-muted">{c?.title}</span>}
                  <div className="flex flex-wrap gap-1">
                    {r.checks.map((k) => (
                      <span key={k.label} className={`inline-flex h-5 items-center gap-1 rounded-full px-1.5 text-[11px] font-medium ${k.ok ? "bg-money/10 text-money" : "bg-[#ef4444]/10 text-[#dc2626] dark:text-[#f87171]"}`}>
                        {k.ok ? <CheckIcon className="size-3" /> : <XIcon className="size-3" />}{k.label}
                      </span>
                    ))}
                  </div>
                  {r.reason && <span className="text-xs text-[#dc2626] dark:text-[#f87171]">Rejected: {r.reason}</span>}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <dl className="flex gap-4 text-xs">
                  <div><dt className="text-page-text-muted">Views</dt><dd className="font-medium text-page-text">{views(r.views)}</dd></div>
                  <div><dt className="text-page-text-muted">Est. payout</dt><dd className="font-medium text-money">{nairaFull(payoutFor(r))}</dd></div>
                  <div className="max-sm:hidden"><dt className="text-page-text-muted">Posted</dt><dd className="font-medium text-page-text">{r.postedHoursAgo < 24 ? `${r.postedHoursAgo}h ago` : `${Math.floor(r.postedHoursAgo / 24)}d ago`}</dd></div>
                </dl>
                {tab === "pending" && (
                  <div className="flex gap-1.5">
                    <button aria-label={`Reject ${r.creator.handle}`} onClick={() => { setReason(failed ? REJECT_REASONS[r.checks[0].ok ? 1 : 0] : REJECT_REASONS[0]); setRejecting([r.id]); }} className="grid size-9 place-items-center rounded-full bg-fg/[0.06] text-page-text hover:bg-[#ef4444]/15 hover:text-[#dc2626]">
                      <XIcon className="size-4" />
                    </button>
                    <button aria-label={`Approve ${r.creator.handle}`} onClick={() => decide([r.id], "approved")} className="badge-accent grid size-9 place-items-center rounded-full text-white active:scale-95">
                      <CheckIcon className="size-4" />
                    </button>
                  </div>
                )}
                {tab !== "pending" && (
                  <button onClick={() => decide([r.id], "pending")} className={`${btn.secondary} h-8 px-3 text-[13px]`}>Undo</button>
                )}
              </div>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="flex flex-col items-center gap-1 rounded-2xl bg-fg/[0.03] p-10 text-center">
            <span className="text-sm font-medium text-page-text">{tab === "pending" ? "You're all caught up" : `No ${tab} clips`}</span>
            <span className="text-xs text-page-text-muted">{tab === "pending" ? "New submissions show up here as creators post." : "Decisions you make will show up here."}</span>
          </li>
        )}
      </ul>

      {campaignId && (() => {
        const c = getOwnedCampaign(campaignId);
        return c ? <p className="text-xs text-page-text-muted">Paid at {rateText(c.rate)}/1K views, capped at {nairaFull(c.maxPerPost)} per post, after {c.minViewsToPay.toLocaleString("en-NG")} views.</p> : null;
      })()}

      <Dialog
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title={rejecting && rejecting.length > 1 ? `Reject ${rejecting.length} clips` : "Reject clip"}
        footer={<><button onClick={() => setRejecting(null)} className={btn.secondary}>Cancel</button><button onClick={confirmReject} className={btn.inverse}>Reject</button></>}
      >
        <p className="mb-3 text-[13px] text-page-text-muted">The creator sees this reason and can fix and resubmit.</p>
        <div className="flex flex-col gap-1.5">
          {REJECT_REASONS.map((x) => (
            <label key={x} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm ${reason === x ? "border-accent bg-accent/[0.06]" : "border-fg/[0.08]"} text-page-text`}>
              <input type="radio" name="reason" checked={reason === x} onChange={() => setReason(x)} className="size-4 accent-[#7C3AED]" />{x}
            </label>
          ))}
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={240} placeholder="Add a note (optional)" className={`${inputCls} mt-1 h-20 resize-none py-2.5`} />
        </div>
      </Dialog>

      {toast && (
        <div role="status" className="fixed inset-x-0 bottom-24 z-[70] mx-auto w-fit rounded-full bg-inverse px-4 py-2 text-sm font-medium text-inverse-text shadow-lg md:bottom-8">{toast}</div>
      )}
    </div>
  );
}
