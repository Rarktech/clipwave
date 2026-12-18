"use client";

import { useState } from "react";
import { LinkIcon } from "@/components/icons";

/** Hero description: 3 lines, then "Show more" expands it */
export function ShowMore({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-w-0 flex-col">
      <p className={`whitespace-pre-line text-xs font-medium leading-[1.3] text-white/70 tracking-display ${open ? "" : "line-clamp-3"}`}>{text}</p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="mt-1.5 cursor-pointer self-start text-xs font-medium leading-none text-white/90 underline-offset-4 tracking-display hover:underline"
      >
        {open ? "Show less" : "Show more"}
      </button>
    </div>
  );
}

/** White round share button: copies the page link */
export function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? "Link copied" : "Share campaign"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {}
      }}
      className="flex h-[35px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-[9px] text-sm font-medium text-[#171717] shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-transform hover:scale-105 active:scale-95"
    >
      <LinkIcon className="size-[17px]" />
      {copied && <span className="pe-1">Copied</span>}
    </button>
  );
}
