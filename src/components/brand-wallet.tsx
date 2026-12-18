"use client";

import { useState } from "react";
import { Card, Dialog, Field, MoneyInput, PageTitle, btn } from "@/components/brand-ui";
import { naira, nairaFull } from "@/lib/format";
import { business, ownedCampaigns, virtualAccount, walletTx } from "@/lib/owner";

type Method = "transfer" | "card" | "ussd";

export function BrandWallet() {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(1_000_000);
  const [method, setMethod] = useState<Method>("transfer");
  const [copied, setCopied] = useState(false);
  const held = ownedCampaigns.filter((c) => c.status !== "ended" && c.status !== "draft").reduce((t, c) => t + Math.max(0, c.budget - c.paid), 0);

  const copy = async () => {
    try { await navigator.clipboard.writeText(virtualAccount.number.replace(/\s/g, "")); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <PageTitle title="Wallet" subtitle="Fund campaigns from here. Unspent budgets come back here when a campaign ends." />

      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <Card className="flex flex-col gap-3">
          <span className="text-[13px] text-page-text-muted">Available</span>
          <span className="text-[32px] font-semibold leading-none text-page-text tracking-display">{nairaFull(business.wallet)}</span>
          <button onClick={() => setOpen(true)} className={`${btn.primary} self-start`}>Add funds</button>
        </Card>
        <Card className="flex flex-col gap-1.5">
          <span className="text-[13px] text-page-text-muted">Held for campaigns</span>
          <span className="text-xl font-semibold text-page-text tracking-display">{nairaFull(held)}</span>
          <span className="text-xs text-page-text-muted">Only released to creators for approved views.</span>
        </Card>
        <Card className="flex flex-col gap-1.5">
          <span className="text-[13px] text-page-text-muted">Transfer to fund</span>
          <span className="text-base font-semibold text-page-text tracking-display">{virtualAccount.number}</span>
          <span className="text-xs text-page-text-muted">{virtualAccount.bank} · {virtualAccount.name}</span>
          <button onClick={copy} className={`${btn.secondary} mt-1 h-8 self-start px-3 text-[13px]`}>{copied ? "Copied" : "Copy number"}</button>
        </Card>
      </div>

      <Card className="flex flex-col p-2">
        <h3 className="px-2 pt-1 pb-2 text-[15px] font-semibold text-page-text tracking-display">History</h3>
        <ul className="flex flex-col">
          {walletTx.map((t) => (
            <li key={t.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-fg/[0.02]">
              <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${t.amount > 0 ? "bg-money/10 text-money" : "bg-fg/[0.06] text-page-text-muted"}`}>{t.amount > 0 ? "+" : "−"}</span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-page-text">{t.label}</span>
                <span className="text-xs text-page-text-muted">{t.date}{t.method ? ` · ${t.method}` : ""}</span>
              </div>
              <span className={`text-sm font-semibold ${t.amount > 0 ? "text-money" : "text-page-text"}`}>{t.amount > 0 ? "+" : "−"}{nairaFull(Math.abs(t.amount))}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Add funds"
        footer={<><button onClick={() => setOpen(false)} className={btn.secondary}>Cancel</button>
          <button disabled={amount < 10_000} onClick={() => setOpen(false)} className={btn.primary}>{method === "transfer" ? "I've sent it" : `Pay ${naira(amount)}`}</button></>}>
        <div className="flex flex-col gap-3">
          <Field label="Amount" hint="Minimum ₦10,000. No fee for bank transfer."><MoneyInput value={amount} onChange={setAmount} /></Field>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Payment method">
            {([["transfer", "Transfer"], ["card", "Card"], ["ussd", "USSD"]] as [Method, string][]).map(([v, l]) => (
              <button key={v} role="radio" aria-checked={method === v} onClick={() => setMethod(v)}
                className={`h-10 rounded-xl text-[13px] font-medium ${method === v ? "bg-accent text-white" : "bg-fg/[0.06] text-page-text hover:bg-fg/10"}`}>{l}</button>
            ))}
          </div>
          {method === "transfer" && (
            <div className="rounded-xl bg-fg/[0.04] p-3 text-[13px] text-page-text">
              Send <b>{nairaFull(amount)}</b> to <b>{virtualAccount.number}</b> ({virtualAccount.bank}). It lands in your wallet within minutes.
            </div>
          )}
          {method === "card" && <p className="text-[13px] text-page-text-muted">You&apos;ll enter your Verve, Mastercard or Visa details on our payment provider&apos;s secure page.</p>}
          {method === "ussd" && <p className="text-[13px] text-page-text-muted">We&apos;ll give you a code to dial from the phone linked to your bank account.</p>}
        </div>
      </Dialog>
    </div>
  );
}
