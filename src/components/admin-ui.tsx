"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/brand-ui";
import { btn, inputCls } from "@/components/brand-styles";
import type { Result } from "@/app/admin/actions";

type Tone = "primary" | "secondary" | "danger";

/**
 * One moderation button. With `note` it first asks for a reason (sent to the brand or creator);
 * without it, it acts straight away.
 */
export function Decision({
  label, tone = "secondary", act, note, size = "md",
}: {
  label: string;
  tone?: Tone;
  act: (note: string) => Promise<Result>;
  note?: { title: string; label: string; placeholder: string; confirm: string; required?: boolean };
  size?: "sm" | "md";
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const [done, setDone] = useState(false);
  const router = useRouter();
  const cls = `${btn[tone]} ${size === "sm" ? "h-8 px-3 text-[13px]" : ""}`;

  const go = (value: string) =>
    start(async () => {
      setError(null);
      const r = await act(value);
      if (r.error) setError(r.error);
      else { setOpen(false); setText(""); setDone(true); router.refresh(); setTimeout(() => setDone(false), 4000); }
    });

  // The list refreshes a moment later; show the result straight away
  if (done) return <span className="inline-flex h-9 items-center gap-1 rounded-full bg-fg/[0.05] px-3 text-[13px] font-medium text-page-text-muted">✓ Saved</span>;

  if (!note) {
    return (
      <span className="inline-flex flex-col items-end gap-1">
        <button type="button" disabled={busy} onClick={() => go("")} className={cls}>{busy ? "Saving…" : label}</button>
        {error && <span role="alert" className="text-xs text-[#dc2626] dark:text-[#f87171]">{error}</span>}
      </span>
    );
  }

  const short = (note.required ?? true) && text.trim().length < 5;
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); setError(null); }} className={cls}>{label}</button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title={note.title}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={busy} className={btn.secondary}>Cancel</button>
            <button type="button" onClick={() => go(text)} disabled={busy || short} className={btn[tone === "secondary" ? "primary" : tone]}>
              {busy ? "Saving…" : note.confirm}
            </button>
          </>
        }
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-page-text">{note.label}</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder={note.placeholder}
            className={`${inputCls} h-auto resize-none py-2.5 leading-relaxed`}
          />
        </label>
        {error && <p role="alert" className="mt-2 text-xs text-[#dc2626] dark:text-[#f87171]">{error}</p>}
      </Dialog>
    </>
  );
}
