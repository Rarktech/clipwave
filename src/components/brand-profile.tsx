"use client";

import { useState } from "react";
import { Card, Field, PageTitle, btn, inputCls } from "@/components/brand-ui";
import { CheckIcon } from "@/components/icons";
import { Select } from "@/components/pickers";
import { business } from "@/lib/owner";

const ROLES = ["Owner", "Admin", "Reviewer", "Finance"];

export function BrandProfile() {
  const [name, setName] = useState(business.name);
  const [rc, setRc] = useState(business.rcNumber);
  const [team, setTeam] = useState(business.team);
  const [invite, setInvite] = useState("");
  const [saved, setSaved] = useState(false);
  const validInvite = /^\S+@\S+\.\S+$/.test(invite);

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <PageTitle title="Business profile" subtitle="How your brand appears to creators, and who on your team can do what." />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-2xl text-xl font-semibold text-white" style={{ background: `linear-gradient(135deg, hsl(${business.hue} 80% 60%), hsl(${business.hue + 40} 70% 40%))` }}>{name[0]}</span>
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-semibold text-page-text">{name || "Your business"}</span>
              {business.kyb === "verified" && (
                <span className="flex items-center gap-1 text-xs font-medium text-money"><CheckIcon className="size-3.5" />Verified business</span>
              )}
            </div>
          </div>
          <Field label="Business name"><input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} /></Field>
          <Field label="CAC / RC number" hint="Optional, but verified businesses get a badge and faster campaign approval.">
            <input className={inputCls} value={rc} onChange={(e) => { setRc(e.target.value); setSaved(false); }} placeholder="RC 0000000" />
          </Field>
          <button disabled={!name.trim() || saved} onClick={() => setSaved(true)} className={`${btn.inverse} self-end`}>{saved ? "Saved" : "Save changes"}</button>
        </Card>

        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-page-text tracking-display">Team</h3>
            <span className="text-xs text-page-text-muted">{team.length} of 5 seats</span>
          </div>
          <ul className="flex flex-col">
            {team.map((m, i) => (
              <li key={m.email} className="flex items-center gap-3 py-2">
                <span className="grid size-8 place-items-center rounded-full bg-fg/[0.08] text-xs font-semibold text-page-text">{m.name[0]}</span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-page-text">{m.name}</span>
                  <span className="truncate text-xs text-page-text-muted">{m.email}</span>
                </div>
                {m.role === "Owner" ? (
                  <span className="text-xs text-page-text-muted">Owner</span>
                ) : (
                  <Select size="sm" label={`Role for ${m.name}`} value={m.role} onChange={(v) => setTeam(team.map((x, j) => (j === i ? { ...x, role: v } : x)))}
                    options={ROLES.filter((r) => r !== "Owner").map((r) => ({ value: r, label: r }))} />
                )}
              </li>
            ))}
          </ul>
          <div className="flex gap-2 border-t border-fg/[0.06] pt-3">
            <input className={inputCls} value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="teammate@company.com" type="email" />
            <button disabled={!validInvite || team.length >= 5} onClick={() => { setTeam([...team, { name: invite.split("@")[0], email: invite, role: "Reviewer" }]); setInvite(""); }} className={btn.secondary}>Invite</button>
          </div>
          <p className="text-xs text-page-text-muted">Reviewers approve clips. Finance can add funds. Admins can do both and edit campaigns.</p>
        </Card>
      </div>
    </div>
  );
}
