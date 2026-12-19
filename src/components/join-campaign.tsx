"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { joinCampaign, leaveCampaign, submitClip } from "@/app/campaigns/actions";
import { Dialog, Field } from "@/components/brand-ui";
import { PLATFORM_NAME, type Platform } from "@/lib/campaigns";
import { browserClient } from "@/lib/supabase/client";
import { useMe } from "@/lib/use-me";

// One membership lookup per campaign, shared by every Join button on the page.
const state = new Map<string, boolean>();
const loading = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let forUser: string | undefined;
const emit = () => listeners.forEach((l) => l());

function setJoined(slug: string, joined: boolean) {
  state.set(slug, joined);
  emit();
}

function load(slug: string, userId: string) {
  if (forUser !== userId) {
    // A different person signed in on this tab: forget the last one's memberships.
    forUser = userId;
    state.clear();
    loading.clear();
  }
  if (!loading.has(slug)) {
    loading.set(slug, (async () => {
      const { data } = await browserClient()
        .from("campaign_members")
        .select("campaign_id, campaigns!inner(slug)")
        .eq("clipper_id", userId)
        .eq("campaigns.slug", slug)
        .limit(1);
      setJoined(slug, (data?.length ?? 0) > 0);
    })());
  }
  return loading.get(slug)!;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

function useJoined(slug: string, userId: string | undefined) {
  const joined = useSyncExternalStore(subscribe, () => state.get(slug), () => undefined);
  useEffect(() => {
    if (userId) void load(slug, userId);
  }, [slug, userId]);
  return joined;
}

const BTN =
  "badge-accent inline-flex h-9 flex-none cursor-pointer items-center justify-center rounded-full px-3.5 text-sm font-medium leading-none text-white tracking-display transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] disabled:cursor-default disabled:opacity-60 disabled:hover:scale-100 max-lg:h-auto max-lg:min-h-9 max-lg:py-2 max-lg:text-center max-lg:text-balance";

export function JoinCampaign({ slug, platforms }: { slug: string; platforms: Platform[] }) {
  const me = useMe();
  const joined = useJoined(slug, me?.id);
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  if (me === null) {
    return <Link href={`/login?next=${encodeURIComponent(`/campaigns/${slug}`)}`} className={BTN}>Join campaign</Link>;
  }
  if (me === undefined || joined === undefined) {
    return <span aria-hidden className="inline-flex h-9 w-[124px] flex-none animate-pulse rounded-full bg-fg/[0.06]" />;
  }

  if (!joined) {
    return (
      <span className="flex flex-col items-end gap-1">
        <button
          type="button"
          disabled={busy}
          className={BTN}
          onClick={() => start(async () => {
            setError("");
            const r = await joinCampaign(slug);
            if (r.ok) setJoined(slug, true);
            else setError(r.error);
          })}
        >
          {busy ? "Joining…" : "Join campaign"}
        </button>
        {error && <span role="alert" className="max-w-[220px] text-end text-xs text-[#dc2626] dark:text-[#f87171]">{error}</span>}
      </span>
    );
  }

  return (
    <>
      <button type="button" className={BTN} onClick={() => setOpen(true)}>Submit a clip</button>
      <SubmitDialog open={open} onClose={() => setOpen(false)} slug={slug} platforms={platforms} />
    </>
  );
}

function SubmitDialog({ open, onClose, slug, platforms }: { open: boolean; onClose: () => void; slug: string; platforms: Platform[] }) {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, start] = useTransition();
  const names = platforms.map((p) => PLATFORM_NAME[p]).join(", ");

  const close = () => {
    onClose();
    setLink("");
    setError("");
    setDone(false);
  };

  const submit = () => start(async () => {
    setError("");
    const r = await submitClip(slug, link);
    if (r.ok) setDone(true);
    else setError(r.error);
  });

  const leave = () => start(async () => {
    const r = await leaveCampaign(slug);
    if (r.ok) {
      close();
      setJoined(slug, false);
    } else setError(r.error);
  });

  return (
    <Dialog
      open={open}
      onClose={close}
      title={done ? "Clip submitted" : "Submit a clip"}
      footer={done ? (
        <>
          <button type="button" onClick={() => { setDone(false); setLink(""); }} className="h-9 rounded-full px-4 text-sm font-medium text-page-text hover:bg-fg/[0.06]">Submit another</button>
          <Link href="/submissions" className="badge-accent flex h-9 items-center rounded-full px-4 text-sm font-medium text-white">See my submissions</Link>
        </>
      ) : (
        <>
          <button type="button" onClick={leave} disabled={busy} className="me-auto h-9 rounded-full px-3 text-sm font-medium text-page-text-muted hover:bg-fg/[0.06] hover:text-page-text">Leave campaign</button>
          <button type="button" onClick={close} className="h-9 rounded-full px-4 text-sm font-medium text-page-text hover:bg-fg/[0.06]">Cancel</button>
          <button type="button" onClick={submit} disabled={busy || !link.trim()} className="badge-accent h-9 rounded-full px-4 text-sm font-medium text-white disabled:opacity-50">{busy ? "Submitting…" : "Submit"}</button>
        </>
      )}
    >
      {done ? (
        <p className="text-sm text-page-text-muted">
          The brand will review your clip. Views count from today, and you earn once it&apos;s approved and passes the minimum views.
        </p>
      ) : (
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (link.trim()) submit(); }} className="flex flex-col gap-3">
          <Field label="Post link" hint={`Paste the link to your live post. This campaign takes ${names}.`} error={error}>
            <input
              type="url"
              inputMode="url"
              value={link}
              onChange={(e) => { setLink(e.target.value); setError(""); }}
              placeholder="https://www.tiktok.com/@you/video/…"
              autoFocus
              autoComplete="off"
              spellCheck={false}
              className="h-10 rounded-[12px] bg-fg/[0.06] px-3 text-sm text-page-text outline-none placeholder:text-page-text-muted/70 focus:bg-fg/[0.09] pointer-coarse:text-base"
            />
          </Field>
        </form>
      )}
    </Dialog>
  );
}
