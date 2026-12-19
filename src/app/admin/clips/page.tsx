import { Suspense } from "react";
import { AdminPage, Empty, Ext, In, Item, Pill, Section, Skeleton, ago } from "@/components/admin-bits";
import { Decision } from "@/components/admin-ui";
import { PlatformIcon } from "@/components/icons";
import { getAdminClips, who, type AdminClip } from "@/lib/admin";
import { views } from "@/lib/format";
import { reviewClip } from "../actions";

export const metadata = { title: "Fraud review" };

export default function Page() {
  return (
    <AdminPage title="Clips" subtitle="Flagged clips have earnings on hold until you clear or reject them.">
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </AdminPage>
  );
}

const STATUS = { approved: ["green", "Approved"], pending: ["grey", "Pending"], rejected: ["red", "Rejected"], flagged: ["amber", "Flagged"] } as const;

function Row({ c, now, flagged }: { c: AdminClip; now: number; flagged: boolean }) {
  const [tone, label] = STATUS[c.status as keyof typeof STATUS] ?? STATUS.pending;
  return (
    <Item>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fg/[0.06] text-page-text"><PlatformIcon platform={c.platform} className="size-4" /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Ext href={c.post_url}>{c.post_url.replace(/^https?:\/\/(www\.)?/, "")}</Ext>
          <Pill tone={tone}>{label}</Pill>
        </div>
        <p className="text-[13px] text-page-text-muted">
          {who(c.profiles)} · <In href={`/campaigns/${c.campaigns.slug}`}>{c.campaigns.title}</In> ({c.campaigns.organizations.name}) · {views(Number(c.views))} views · {ago(c.created_at, now)}
        </p>
        {c.flag_reason && <p className="text-xs text-[#b45309] dark:text-[#fbbf24]">Flag: {c.flag_reason}</p>}
        {c.reject_reason && <p className="text-xs text-[#dc2626] dark:text-[#f87171]">Rejected: {c.reject_reason}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {flagged ? (
          <>
            <Decision label="Reject" tone="danger" act={reviewClip.bind(null, c.id, "rejected")} note={{
              title: "Reject this clip", label: "Reason for the creator", confirm: "Reject clip",
              placeholder: "e.g. Most views came from bot accounts, so this clip can't earn.",
            }} />
            <Decision label="Clear" tone="primary" act={reviewClip.bind(null, c.id, "approved")} />
          </>
        ) : (
          <Decision label="Flag" size="sm" act={reviewClip.bind(null, c.id, "flagged")} note={{
            title: "Flag for a fraud check", label: "What looks wrong?", confirm: "Flag clip",
            placeholder: "e.g. 400K views in an hour from a 2K-follower account.",
          }} />
        )}
      </div>
    </Item>
  );
}

async function Content() {
  const { flagged, recent, now } = await getAdminClips();
  return (
    <>
      <Section title="Flagged" count={flagged.length}>
        {flagged.length === 0 ? <Empty title="Nothing flagged" text="The view checker and your team's flags land here." />
          : flagged.map((c) => <Row key={c.id} c={c} now={now} flagged />)}
      </Section>
      <Section title="Latest clips" count={recent.length}>
        {recent.length === 0 ? <Empty title="No clips yet" text="Every clip creators submit shows here, newest first." />
          : recent.map((c) => <Row key={c.id} c={c} now={now} flagged={false} />)}
      </Section>
    </>
  );
}
