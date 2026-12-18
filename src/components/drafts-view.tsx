"use client";

import Link from "next/link";
import { useState } from "react";
import { thumbBg } from "@/components/campaign-card";
import { Dialog } from "@/components/brand-ui";
import { btn, inputCls } from "@/components/brand-styles";
import { CheckIcon, LinkIcon, PlusIcon, UploadIcon } from "@/components/icons";
import { Select } from "@/components/pickers";
import { Segments } from "@/components/segments";
import { campaigns } from "@/lib/campaigns";
import { drafts as seed, type Draft, type DraftStatus } from "@/lib/me";

const LABEL: Record<DraftStatus, string> = { in_review: "In review", changes: "Changes requested", approved: "Approved to post" };
const STYLE: Record<DraftStatus, string> = {
  in_review: "bg-[#3b82f6]/10 text-[#2563eb] dark:text-[#60a5fa]",
  changes: "bg-[#f59e0b]/12 text-[#b45309] dark:text-[#fbbf24]",
  approved: "bg-money/10 text-money",
};
const ugc = campaigns.filter((c) => c.format === "ugc");

/** UGC drafts: send a video to the brand before posting, get feedback, then post and submit the link. */
export function DraftsView() {
  const [items, setItems] = useState<Draft[]>(seed);
  const [tab, setTab] = useState<"all" | DraftStatus>("all");
  const [dialog, setDialog] = useState<null | { kind: "new" } | { kind: "version"; d: Draft } | { kind: "post"; d: Draft }>(null);
  const [campaignId, setCampaignId] = useState(ugc[0]?.id ?? "");
  const [file, setFile] = useState("");
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2600); };

  const count = (s: DraftStatus) => items.filter((d) => d.status === s).length;
  const list = items.filter((d) => tab === "all" || d.status === tab);
  const closeAll = () => { setDialog(null); setFile(""); setNote(""); setLink(""); };
  const validLink = /^https?:\/\/(www\.)?(tiktok\.com|vm\.tiktok\.com|instagram\.com|youtube\.com|youtu\.be|x\.com|twitter\.com|facebook\.com|fb\.watch)\/\S+/i.test(link.trim());

  const send = () => {
    if (!dialog || !file) return;
    if (dialog.kind === "new") {
      const c = ugc.find((x) => x.id === campaignId) ?? ugc[0];
      setItems([{ id: `d${Date.now()}`, campaign: c, file, version: 1, status: "in_review", sentDaysAgo: 0 }, ...items]);
    } else if (dialog.kind === "version") {
      setItems(items.map((d) => (d.id === dialog.d.id ? { ...d, file, version: d.version + 1, status: "in_review", sentDaysAgo: 0, feedback: undefined } : d)));
    }
    closeAll();
    flash("Draft sent. Brands usually reply within 48 hours.");
  };

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold text-page-text tracking-display">Drafts</h2>
          <p className="text-sm text-page-text-muted">For UGC campaigns, the brand checks your video before you post it.</p>
        </div>
        <button onClick={() => setDialog({ kind: "new" })} className={btn.primary}><PlusIcon className="size-4" />New draft</button>
      </div>

      <div className="scrollbar-hide min-w-0 max-w-full overflow-x-auto">
        <Segments label="Draft status" value={tab} onChange={setTab} options={[
          { value: "all", label: "All", count: items.length },
          { value: "changes", label: "Changes", count: count("changes") },
          { value: "in_review", label: "In review", count: count("in_review") },
          { value: "approved", label: "Approved", count: count("approved") },
        ]} />
      </div>

      <ul className="flex flex-col gap-2">
        {list.map((d) => (
          <li key={d.id} className="flex flex-col gap-3 rounded-2xl bg-card-bg p-3 shadow-[0_0_0_1px_var(--border)] sm:flex-row sm:items-start">
            <span className="relative grid h-[88px] w-[54px] shrink-0 place-items-center overflow-hidden rounded-lg text-white max-sm:hidden" style={{ background: thumbBg(d.campaign) }}>
              <span className="text-[10px] font-semibold">v{d.version}</span>
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/campaigns/${d.campaign.id}`} className="truncate text-[15px] font-semibold text-page-text tracking-display hover:underline">{d.campaign.title}</Link>
                <span className={`inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-semibold ${STYLE[d.status]}`}>{LABEL[d.status]}</span>
              </div>
              <span className="text-xs text-page-text-muted">{d.file} · version {d.version} · sent {d.sentDaysAgo === 0 ? "today" : `${d.sentDaysAgo}d ago`}</span>
              {d.feedback && (
                <div className="mt-1 flex gap-2.5 rounded-xl bg-fg/[0.04] p-3">
                  <span className="size-6 shrink-0 rounded-full" style={{ background: `hsl(${d.campaign.owner.hue} 70% 55%)` }} />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs font-semibold text-page-text">{d.campaign.owner.name}</span>
                    <p className="text-[13px] text-page-text">{d.feedback}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex shrink-0 gap-2 sm:flex-col">
              {d.status === "changes" && <button onClick={() => setDialog({ kind: "version", d })} className={btn.primary}><UploadIcon className="size-4" />Send new version</button>}
              {d.status === "approved" && <button onClick={() => setDialog({ kind: "post", d })} className={btn.primary}><LinkIcon className="size-4" />Submit post link</button>}
              {d.status === "in_review" && <span className="text-xs text-page-text-muted">Waiting for the brand</span>}
            </div>
          </li>
        ))}
        {list.length === 0 && (
          <li className="flex flex-col items-center gap-1 rounded-2xl bg-fg/[0.03] p-10 text-center">
            <span className="text-sm font-medium text-page-text">No drafts here</span>
            <span className="text-xs text-page-text-muted">Join a UGC campaign and send your first video for feedback.</span>
          </li>
        )}
      </ul>

      <Dialog
        open={dialog?.kind === "new" || dialog?.kind === "version"}
        onClose={closeAll}
        title={dialog?.kind === "version" ? `Send version ${dialog.d.version + 1}` : "New draft"}
        footer={<><button onClick={closeAll} className={btn.secondary}>Cancel</button><button disabled={!file} onClick={send} className={btn.primary}>Send to brand</button></>}
      >
        <div className="flex flex-col gap-3">
          {dialog?.kind === "new" && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-page-text">Campaign</span>
              <Select label="Campaign" value={campaignId} onChange={setCampaignId} options={ugc.map((c) => ({ value: c.id, label: c.title, hint: c.owner.name }))} />
            </div>
          )}
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-fg/15 p-6 text-center hover:bg-fg/[0.03]">
            {file ? <CheckIcon className="size-5 text-money" /> : <UploadIcon className="size-5 text-page-text-muted" />}
            <span className="text-sm font-medium text-page-text">{file || "Choose a video"}</span>
            <span className="text-xs text-page-text-muted">MP4 or MOV, up to 500 MB. Don&apos;t post it yet.</span>
            <input type="file" accept="video/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
          </label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Note for the brand (optional)" className={`${inputCls} h-20 resize-none py-2.5`} />
        </div>
      </Dialog>

      <Dialog
        open={dialog?.kind === "post"}
        onClose={closeAll}
        title="Submit your post"
        footer={<><button onClick={closeAll} className={btn.secondary}>Cancel</button>
          <button disabled={!validLink} onClick={() => { if (dialog?.kind === "post") setItems(items.filter((x) => x.id !== dialog.d.id)); closeAll(); flash("Submitted! Track it in Submissions."); }} className={btn.primary}>Submit</button></>}
      >
        <div className="flex flex-col gap-2">
          <p className="text-[13px] text-page-text-muted">Post the approved video, then paste the link. Views count from the moment you post.</p>
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.tiktok.com/@you/video/…" className={inputCls} />
          {link && !validLink && <span className="text-xs text-[#dc2626] dark:text-[#f87171]">Paste a TikTok, Instagram, YouTube, X or Facebook post link.</span>}
        </div>
      </Dialog>

      {toast && <div role="status" className="fixed inset-x-0 bottom-24 z-[70] mx-auto w-fit max-w-[90vw] rounded-full bg-inverse px-4 py-2 text-center text-sm font-medium text-inverse-text shadow-lg md:bottom-8">{toast}</div>}
    </div>
  );
}
