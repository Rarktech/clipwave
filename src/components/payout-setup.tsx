"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/brand-ui";
import { btn } from "@/components/brand-styles";
import { CheckIcon } from "@/components/icons";
import { BankForm } from "@/components/onboarding";
import { PayoutsReady } from "@/components/finance-view";
import { me } from "@/lib/me";

export type PayoutBank = { bank: string; number: string; name: string };
type Setup = { identity: boolean; bank?: PayoutBank };
const KEY = "payout-setup";

/**
 * Finance entry point. Until identity and a bank account are set up, show the
 * "Set up payouts" checklist; afterwards, the balance and withdrawals view.
 */
export function FinanceView() {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [dialog, setDialog] = useState<null | "identity" | "bank">(null);

  useEffect(() => {
    try { setSetup(JSON.parse(localStorage.getItem(KEY) ?? "") as Setup); } catch { setSetup({ identity: false }); }
    const edit = () => setDialog("bank");
    window.addEventListener("payout-edit-bank", edit);
    return () => window.removeEventListener("payout-edit-bank", edit);
  }, []);
  const save = (s: Setup) => { setSetup(s); localStorage.setItem(KEY, JSON.stringify(s)); };

  if (!setup) return null;
  const ready = setup.identity && !!setup.bank;

  return (
    <>
      {ready ? (
        <PayoutsReady bank={setup.bank!} />
      ) : (
        <Checklist setup={setup} onStart={setDialog} />
      )}
      <IdentityDialog open={dialog === "identity"} onClose={() => setDialog(null)} onDone={() => { save({ ...setup, identity: true }); setDialog(null); }} />
      <BankDialog open={dialog === "bank"} current={setup.bank} onClose={() => setDialog(null)} onDone={(bank) => { save({ ...setup, bank }); setDialog(null); }} />
    </>
  );
}

function Checklist({ setup, onStart }: { setup: Setup; onStart: (s: "identity" | "bank") => void }) {
  const steps = [
    { id: "identity" as const, title: "Verify your identity", sub: "A one-time check with our payments partner, using your NIN or BVN.", done: setup.identity, Icon: IdGlyph },
    { id: "bank" as const, title: "Add a bank account", sub: setup.bank ? `${setup.bank.bank} ••${setup.bank.number.slice(-4)} · ${setup.bank.name}` : "The Nigerian account your withdrawals go to.", done: !!setup.bank, Icon: CashGlyph },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const nextId = steps.find((s) => !s.done)?.id;

  return (
    <div className="px-4 py-8 sm:py-10">
      <section className="mx-auto flex max-w-[672px] flex-col gap-4 rounded-2xl border border-fg/[0.08] bg-card-bg p-6 max-sm:p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-page-text tracking-display">Set up payouts</h2>
          <span className="text-[15px] text-page-text-muted tabular-nums">{doneCount}/{steps.length}</span>
        </div>
        <p className="text-[15px] leading-relaxed text-page-text-muted">
          Your earnings are paid straight into your bank account. Do these once to start withdrawing. The ID check opens on our payments partner&apos;s page and brings you back here.
        </p>
        <div className="h-1.5 overflow-hidden rounded-full bg-fg/[0.06]" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-label="Payout setup progress">
          <div className="bg-accent-gradient h-full rounded-full transition-[width] duration-500" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
        </div>
        <ul className="mt-2 flex flex-col gap-5">
          {steps.map(({ id, title, sub, done, Icon }) => (
            <li key={id} className="flex items-center gap-4">
              <span className={`grid size-12 shrink-0 place-items-center rounded-full ${done ? "bg-money/10 text-money" : "bg-fg/[0.06] text-page-text-muted"}`}>
                {done ? <CheckIcon className="size-5" /> : <Icon />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={`text-[17px] text-page-text tracking-display ${done ? "text-page-text-muted line-through decoration-fg/30" : ""}`}>{title}</span>
                <span className="text-[15px] text-page-text-muted">{sub}</span>
              </div>
              {id === nextId && (
                <button onClick={() => onStart(id)} className="h-11 shrink-0 rounded-full bg-fg/[0.06] px-5 text-[15px] font-medium text-page-text transition-colors hover:bg-fg/10 active:scale-[0.98]">
                  Continue
                </button>
              )}
              {done && id === "bank" && (
                <button onClick={() => onStart("bank")} className="shrink-0 text-[13px] font-medium text-page-text-muted hover:text-page-text">Edit</button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function IdentityDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [phase, setPhase] = useState<"intro" | "away">("intro");
  const doneRef = useRef(onDone);
  useEffect(() => { doneRef.current = onDone; });
  useEffect(() => { if (open) setPhase("intro"); }, [open]);
  useEffect(() => {
    if (!open || phase !== "away") return;
    const t = setTimeout(() => { setPhase("intro"); doneRef.current(); }, 1600); // mock: partner redirects back verified
    return () => clearTimeout(t);
  }, [open, phase]);

  return (
    <Dialog open={open} onClose={onClose} title="Verify your identity"
      footer={phase === "intro" ? <><button onClick={onClose} className={btn.secondary}>Not now</button><button onClick={() => setPhase("away")} className={btn.primary}>Continue to partner</button></> : undefined}>
      {phase === "intro" ? (
        <div className="flex flex-col gap-3 text-[13px] text-page-text">
          <p className="text-page-text-muted">Nigerian law requires a one-time ID check before we can send you money. It takes about 2 minutes.</p>
          <ul className="flex flex-col gap-2">
            {["Your NIN or BVN", "A selfie to match your photo", "The name must match your bank account"].map((x) => (
              <li key={x} className="flex items-center gap-2"><CheckIcon className="size-4 text-money" />{x}</li>
            ))}
          </ul>
          <p className="text-xs text-page-text-muted">The check happens on our payments partner&apos;s secure page; we only receive the result. Demo: no real check runs.</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <span className="size-8 animate-spin rounded-full border-2 border-fg/15 border-t-accent" />
          <span className="text-sm text-page-text">Waiting for our payments partner…</span>
          <span className="text-xs text-page-text-muted">You&apos;ll come back here automatically.</span>
        </div>
      )}
    </Dialog>
  );
}

function BankDialog({ open, current, onClose, onDone }: { open: boolean; current?: PayoutBank; onClose: () => void; onDone: (b: PayoutBank) => void }) {
  const [bank, setBank] = useState<PayoutBank | undefined>(current);
  useEffect(() => { if (open) setBank(current); }, [open, current]);
  return (
    <Dialog open={open} onClose={onClose} title={current ? "Change bank account" : "Add a bank account"}
      footer={<><button onClick={onClose} className={btn.secondary}>Cancel</button><button disabled={!bank} onClick={() => bank && onDone(bank)} className={btn.primary}>Save account</button></>}>
      {open && <BankForm bank={current} name={me.displayName === "Ade" ? "Ade Oluwaseun" : me.displayName} onChange={setBank} />}
    </Dialog>
  );
}

function IdGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M9 2.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5V4h2.5A2.5 2.5 0 0 1 20 6.5v13a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5v-13A2.5 2.5 0 0 1 6.5 4H9zM11 3v2.5h2V3zm1 8a2.25 2.25 0 1 0 0 4.5A2.25 2.25 0 0 0 12 11m-3.5 8.25c0-1.5 1.6-2.25 3.5-2.25s3.5.75 3.5 2.25V19h-7z" />
    </svg>
  );
}

function CashGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path fillRule="evenodd" d="M2 7.5A2.5 2.5 0 0 1 4.5 5h15A2.5 2.5 0 0 1 22 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 16.5zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M5 8.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 1 0v-1a.5.5 0 0 0-.5-.5m14 6a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 1 0v-1a.5.5 0 0 0-.5-.5" clipRule="evenodd" />
    </svg>
  );
}
