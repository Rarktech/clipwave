"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/brand-ui";
import { btn, inputCls } from "@/components/brand-styles";
import { appealClip } from "@/app/campaigns/actions";
import { OwnerAvatar, thumbBg } from "@/components/campaign-card";
import { ChevronDownIcon, EyeIcon, FilmIcon, PlatformIcon } from "@/components/icons";
import { Segments } from "@/components/segments";
import { naira, views } from "@/lib/format";
import type { Submission, SubmissionStatus } from "@/lib/me";

const STATUS: { value: SubmissionStatus; label: string }[] = [
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

const EMPTY: Record<SubmissionStatus, [string, string]> = {
  approved: ["No approved clips yet", "Approved clips count towards your earnings. Submit more to earn more."],
  pending: ["Nothing waiting for review", "Clips you submit show up here while the brand reviews them."],
  rejected: ["No rejected clips", "If a clip is turned down, you'll see the reason here."],
  deleted: ["No deleted clips", "Clips you remove from a campaign end up here."],
};

const SORTS = ["Newest first", "Oldest first", "Most views", "Most earned"] as const;
type Sort = (typeof SORTS)[number];

export function SubmissionsView({ submissions }: { submissions: Submission[] }) {
  const [kind, setKind] = useState<Submission["kind"]>("clip");
  const [status, setStatus] = useState<SubmissionStatus>(() => (submissions.some((s) => s.status === "approved") || !submissions.length ? "approved" : "pending"));
  const [sort, setSort] = useState<Sort>("Newest first");
  const [menu, setMenu] = useState(false);

  const ofKind = submissions.filter((s) => s.kind === kind);
  const list = useMemo(() => {
    const l = ofKind.filter((s) => s.status === status);
    const by: Record<Sort, (a: Submission, b: Submission) => number> = {
      "Newest first": (a, b) => a.daysAgo - b.daysAgo,
      "Oldest first": (a, b) => b.daysAgo - a.daysAgo,
      "Most views": (a, b) => b.views - a.views,
      "Most earned": (a, b) => b.earned - a.earned,
    };
    return [...l].sort(by[sort]);
  }, [ofKind, status, sort]);

  return (
    <div className="flex flex-col gap-5 px-4 py-5 sm:px-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="scrollbar-hide min-w-0 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] sm:[mask-image:none]">
          <Segments
            label="Submission type"
            value={kind}
            onChange={setKind}
            options={[
              { value: "clip", label: "Clips", count: submissions.filter((s) => s.kind === "clip").length },
              { value: "retainer", label: "Retainer", count: submissions.filter((s) => s.kind === "retainer").length },
            ]}
          />
        </div>
        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menu}
            aria-label={`Sort: ${sort}`}
            onClick={() => setMenu((m) => !m)}
            className="pill-outline flex h-9 cursor-pointer items-center gap-1.5 rounded-full ps-2.5 pe-2 transition-colors hover:bg-fg/[0.03]"
          >
            <svg viewBox="0 0 16 16" fill="none" className="size-4 shrink-0 text-page-text" aria-hidden>
              <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" d="M2 3.333h12m-8 9.333h4M4 8h8" />
            </svg>
            <span className="hidden text-[13px] font-medium text-page-text tracking-display sm:block">{sort}</span>
            <ChevronDownIcon className="size-3 shrink-0 text-page-text-muted" />
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
              <div role="menu" className="absolute end-0 top-11 z-50 w-44 rounded-[14px] border-[0.5px] border-fg/[0.08] bg-menu-bg p-1 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
                {SORTS.map((s) => (
                  <button
                    key={s}
                    role="menuitemradio"
                    aria-checked={s === sort}
                    type="button"
                    onClick={() => { setSort(s); setMenu(false); }}
                    className={`flex w-full cursor-pointer items-center rounded-[10px] px-3 py-2 text-start text-[13px] font-medium hover:bg-fg/[0.06] ${s === sort ? "text-page-text" : "text-page-text-muted"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="scrollbar-hide min-w-0 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] sm:[mask-image:none]">
        <Segments
          label="Status"
          value={status}
          onChange={setStatus}
          options={STATUS.map((o) => ({ ...o, count: ofKind.filter((s) => s.status === o.value).length }))}
        />
      </div>

      {list.length === 0 ? (
        <div className="flex min-h-[50vh] flex-1 flex-col items-center justify-center gap-4 self-stretch rounded-2xl p-5">
          <div className="badge-accent flex size-14 items-center justify-center rounded-full text-white ring-2 ring-page-bg">
            <FilmIcon className="size-7" />
          </div>
          <div className="flex max-w-[520px] flex-col items-center gap-1.5 px-5 text-center">
            <h2 className="text-base font-medium text-page-text tracking-display">{EMPTY[status][0]}</h2>
            <p className="text-sm text-page-text-muted tracking-display">{EMPTY[status][1]}</p>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((s) => (
            <li key={s.id}>
              <Row s={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Row({ s }: { s: Submission }) {
  const c = s.campaign;
  return (
    <div className="surface flex items-center gap-3 rounded-2xl p-3 max-sm:flex-wrap">
      <div className="relative aspect-[9/16] w-12 shrink-0 overflow-hidden rounded-[10px]" style={{ background: thumbBg(c) }}>
        <span className="absolute start-1 bottom-1 flex size-5 items-center justify-center rounded-full bg-black/50">
          <PlatformIcon platform={s.platform} className="size-3 text-white" />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {s.url ? (
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="truncate text-sm font-medium text-page-text tracking-display hover:underline">{s.caption}</a>
        ) : (
          <p className="truncate text-sm font-medium text-page-text tracking-display">{s.caption}</p>
        )}
        <Link href={`/campaigns/${c.id}`} className="flex w-fit min-w-0 items-center gap-1.5 text-xs text-page-text-muted hover:text-page-text">
          <span className="flex size-4 shrink-0 [&>span]:size-4"><OwnerAvatar c={c} /></span>
          <span className="truncate">{c.title}</span>
        </Link>
        {s.note && <p className="text-xs text-[#dc2626] dark:text-[#f87171]">{s.note}</p>}
        {s.status === "rejected" && <Appeal s={s} />}
      </div>
      <div className="flex shrink-0 items-center gap-4 text-end max-sm:w-full max-sm:justify-between max-sm:ps-[60px]">
        <span className="flex items-center gap-1 text-[13px] font-medium text-page-text-muted">
          <EyeIcon className="size-3.5" />
          {views(s.views)}
        </span>
        <span className={`min-w-16 text-sm font-semibold ${s.earned ? "text-money" : "text-page-text-muted"}`}>{s.earned ? naira(s.earned) : "—"}</span>
        <span className="w-12 text-xs text-page-text-muted">{s.daysAgo === 0 ? "Today" : `${s.daysAgo}d ago`}</span>
      </div>
    </div>
  );
}

/** Appeal state and button for a rejected clip (one appeal per clip). */
function Appeal({ s }: { s: Submission }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  if (s.appeal?.status === "open") return <p className="text-xs text-page-text-muted">Appeal sent. We usually reply within 2 working days.</p>;
  if (s.appeal?.status === "denied") return <p className="text-xs text-page-text-muted">Appeal turned down{s.appeal.resolution ? `: ${s.appeal.resolution}` : "."}</p>;
  if (s.appeal) return null;

  const send = () => start(async () => {
    setError(null);
    const r = await appealClip(s.id, text);
    if (r.error) setError(r.error);
    else { setOpen(false); router.refresh(); }
  });

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="w-fit text-xs font-semibold text-accent-700 hover:underline dark:text-accent-400">Appeal this decision</button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title="Appeal this rejection"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={busy} className={btn.secondary}>Cancel</button>
            <button type="button" onClick={send} disabled={busy || text.trim().length < 10} className={btn.primary}>{busy ? "Sending…" : "Send appeal"}</button>
          </>
        }
      >
        <p className="mb-3 text-[13px] leading-relaxed text-page-text-muted">
          The Clipwave team will look at your clip and the brand&apos;s reason. You can appeal each clip once, and the decision is final.
        </p>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-page-text">Why should this clip be approved?</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={1000}
            placeholder="e.g. The product is shown at 0:12 and the hashtag is in the caption."
            className={`${inputCls} h-auto resize-none py-2.5 leading-relaxed`} />
        </label>
        {error && <p role="alert" className="mt-2 text-xs text-[#dc2626] dark:text-[#f87171]">{error}</p>}
      </Dialog>
    </>
  );
}
