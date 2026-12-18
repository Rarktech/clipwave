"use client";

import Link from "next/link";
import { useState } from "react";
import { Dialog, MoneyInput } from "@/components/brand-ui";
import { btn } from "@/components/brand-styles";
import { BanknoteIcon, CheckIcon } from "@/components/icons";
import { Select } from "@/components/pickers";
import { nairaFull } from "@/lib/format";
import { me, withdrawals as seed, type Withdrawal } from "@/lib/me";
import type { PayoutBank } from "@/components/payout-setup";

const MIN = 1_000;
const FREE_FROM = 5_000;
const feeFor = (n: number) => (n >= FREE_FROM ? 0 : 50);
const PENDING = 26_300; // approved views not yet released (paid out after the campaign's review window)

/** Creator finance once payouts are set up: balance, withdrawals to bank, auto-withdraw, history. */
export function PayoutsReady({ bank }: { bank: PayoutBank }) {
  const bankLabel = `${bank.bank} ••${bank.number.slice(-4)}`;
  const [balance, setBalance] = useState(me.balance);
  const [history, setHistory] = useState<Withdrawal[]>(seed);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(me.balance);
  const [auto, setAuto] = useState<"off" | "weekly" | "monthly">("off");
  const [done, setDone] = useState<Withdrawal | null>(null);

  const fee = feeFor(amount);
  const error = amount < MIN ? `Minimum is ${nairaFull(MIN)}.` : amount > balance ? "That's more than your balance." : "";

  const withdraw = () => {
    if (error) return;
    const w: Withdrawal = { id: `w${Date.now()}`, amount, fee, date: "Today", status: "processing", ref: `CW-PO-${89000 + history.length}` };
    setHistory([w, ...history]);
    setBalance(balance - amount);
    setOpen(false);
    setDone(w);
  };

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold text-page-text tracking-display">Finance</h2>
        <p className="text-sm text-page-text-muted">Withdraw your earnings to your bank account. Free from {nairaFull(FREE_FROM)}.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.3fr_1fr]">
        <section className="flex flex-col gap-4 rounded-2xl p-5 text-white" style={{ background: "radial-gradient(90% 80% at 100% 0%, #a855f7 0%, transparent 60%), linear-gradient(135deg, #2a1446, #5b21b6)" }}>
          <span className="text-[13px] text-white/75">Available to withdraw</span>
          <span className="text-[36px] font-semibold leading-none tracking-display">{nairaFull(balance)}</span>
          <span className="text-xs text-white/75">+ {nairaFull(PENDING)} pending — released when the brand&apos;s review window closes.</span>
          <button disabled={balance < MIN} onClick={() => { setAmount(balance); setOpen(true); }} className="h-10 self-start rounded-full bg-white px-5 text-sm font-semibold text-[#3b0f7a] transition-transform active:scale-[0.98] disabled:opacity-50">Withdraw</button>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl bg-card-bg p-4 shadow-[0_0_0_1px_var(--border)]">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-money/10 text-money"><BanknoteIcon className="size-5" /></span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold text-page-text">{bankLabel}</span>
              <span className="text-xs text-page-text-muted">{bank.name} · verified</span>
            </div>
            <Link href="/finance?edit=bank" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event("payout-edit-bank")); }} className="text-[13px] font-medium text-accent-700 hover:underline dark:text-accent-400">Change</Link>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-fg/[0.06] pt-3">
            <span className="text-[13px] font-medium text-page-text">Automatic withdrawal</span>
            <Select label="Automatic withdrawal" value={auto} onChange={setAuto} options={[
              { value: "off", label: "Off — I'll withdraw myself" },
              { value: "weekly", label: "Every Friday", hint: `When balance is ${nairaFull(FREE_FROM)} or more` },
              { value: "monthly", label: "Last day of the month", hint: `When balance is ${nairaFull(FREE_FROM)} or more` },
            ]} />
          </div>
        </section>
      </div>

      <section className="flex flex-col rounded-2xl bg-card-bg p-2 shadow-[0_0_0_1px_var(--border)]">
        <h3 className="px-2 pt-1 pb-2 text-[15px] font-semibold text-page-text tracking-display">Withdrawals</h3>
        <ul className="flex flex-col">
          {history.map((w) => (
            <li key={w.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
              <span className={`size-2 shrink-0 rounded-full ${w.status === "paid" ? "bg-money" : w.status === "failed" ? "bg-[#ef4444]" : "animate-pulse bg-accent"}`} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium text-page-text">{w.status === "paid" ? `Paid to ${bankLabel}` : w.status === "failed" ? "Failed — returned to balance" : "Processing"}</span>
                <span className="truncate text-xs text-page-text-muted">{w.date} · {w.ref}{w.fee ? ` · ₦${w.fee} fee` : ""}</span>
              </div>
              <span className={`text-sm font-semibold ${w.status === "failed" ? "text-page-text-muted line-through" : "text-page-text"}`}>{nairaFull(w.amount)}</span>
            </li>
          ))}
        </ul>
      </section>

      <Dialog open={open} onClose={() => setOpen(false)} title="Withdraw to bank"
        footer={<><button onClick={() => setOpen(false)} className={btn.secondary}>Cancel</button><button disabled={!!error} onClick={withdraw} className={btn.primary}>Withdraw {nairaFull(Math.max(0, amount - fee))}</button></>}>
        <div className="flex flex-col gap-3">
          <MoneyInput value={amount} onChange={setAmount} />
          {error && <span className="-mt-1 text-xs text-[#dc2626] dark:text-[#f87171]">{error}</span>}
          <div className="flex gap-1.5">
            {[0.25, 0.5, 1].map((p) => (
              <button key={p} onClick={() => setAmount(Math.floor(balance * p))} className="h-8 rounded-full bg-fg/[0.06] px-3 text-[13px] font-medium text-page-text hover:bg-fg/10">{p === 1 ? "All" : `${p * 100}%`}</button>
            ))}
          </div>
          <dl className="flex flex-col gap-1.5 rounded-xl bg-fg/[0.04] p-3 text-[13px]">
            <div className="flex justify-between"><dt className="text-page-text-muted">To</dt><dd className="text-page-text">{bankLabel}</dd></div>
            <div className="flex justify-between"><dt className="text-page-text-muted">Fee</dt><dd className="text-page-text">{fee ? `₦${fee}` : "Free"}</dd></div>
            <div className="flex justify-between font-semibold"><dt className="text-page-text">You receive</dt><dd className="text-money">{nairaFull(Math.max(0, amount - fee))}</dd></div>
          </dl>
          <p className="text-xs text-page-text-muted">Usually arrives in minutes; at most 24 hours.</p>
        </div>
      </Dialog>

      <Dialog open={!!done} onClose={() => setDone(null)} title="Withdrawal started" footer={<button onClick={() => setDone(null)} className={btn.inverse}>Done</button>}>
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-money/10 text-money"><CheckIcon className="size-6" /></span>
          <span className="text-xl font-semibold text-page-text">{done && nairaFull(done.amount - done.fee)}</span>
          <span className="text-[13px] text-page-text-muted">On its way to {bankLabel}. Reference {done?.ref}.</span>
        </div>
      </Dialog>
    </div>
  );
}
