import { Suspense } from "react";
import { AdminPage, Empty, Ext, In, Item, Pill, Section, Skeleton, ago } from "@/components/admin-bits";
import { Decision } from "@/components/admin-ui";
import { getAdminDisputes, who, type AdminDispute } from "@/lib/admin";
import { resolveDispute } from "../actions";

export const metadata = { title: "Appeals" };

export default function Page() {
  return (
    <AdminPage title="Appeals" subtitle="Creators can appeal a rejected clip once. Your decision is final and they see your note.">
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </AdminPage>
  );
}

function Row({ d, now }: { d: AdminDispute; now: number }) {
  const open = d.status === "open";
  return (
    <Item>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-page-text">{who(d.profiles)}</span>
          <span className="text-page-text-muted">on</span>
          <In href={`/campaigns/${d.submissions.campaigns.slug}`}>{d.submissions.campaigns.title}</In>
          {!open && <Pill tone={d.status === "upheld" ? "green" : "grey"}>{d.status === "upheld" ? "Accepted" : "Turned down"}</Pill>}
        </div>
        <p className="text-[13px]"><Ext href={d.submissions.post_url}>{d.submissions.post_url.replace(/^https?:\/\/(www\.)?/, "")}</Ext></p>
        {d.submissions.reject_reason && <p className="text-xs text-page-text-muted">Rejected because: {d.submissions.reject_reason}</p>}
        <p className="rounded-xl bg-fg/[0.04] px-3 py-2 text-[13px] leading-relaxed text-page-text">“{d.reason}”</p>
        {d.resolution && <p className="text-xs text-page-text-muted">Decision: {d.resolution}</p>}
        <span className="text-xs text-page-text-muted">Appealed {ago(d.created_at, now)}</span>
      </div>
      {open && (
        <div className="flex shrink-0 gap-2">
          <Decision label="Turn down" act={resolveDispute.bind(null, d.id, false)} note={{
            title: "Turn down this appeal", label: "Explain the decision", confirm: "Turn down",
            placeholder: "e.g. The clip still doesn't show the product, which the brief requires.",
          }} />
          <Decision label="Accept" tone="primary" act={resolveDispute.bind(null, d.id, true)} note={{
            title: "Accept this appeal", label: "Note for the creator", confirm: "Accept and approve clip",
            placeholder: "e.g. You're right, the product is shown at 0:12. Approved.",
          }} />
        </div>
      )}
    </Item>
  );
}

async function Content() {
  const { open, closed, now } = await getAdminDisputes();
  return (
    <>
      <Section title="Open" count={open.length}>
        {open.length === 0 ? <Empty title="No open appeals" text="When a creator appeals a rejected clip, it shows here." />
          : open.map((d) => <Row key={d.id} d={d} now={now} />)}
      </Section>
      {closed.length > 0 && (
        <Section title="Decided" count={closed.length}>
          {closed.map((d) => <Row key={d.id} d={d} now={now} />)}
        </Section>
      )}
    </>
  );
}
