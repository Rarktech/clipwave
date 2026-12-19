import { Suspense } from "react";
import { AdminPage, Empty, In, Item, Pill, Section, Skeleton, ago } from "@/components/admin-bits";
import { Decision } from "@/components/admin-ui";
import { PlatformIcon } from "@/components/icons";
import { getAdminCampaigns, type AdminCampaign } from "@/lib/admin";
import { naira } from "@/lib/format";
import { pauseCampaign, reviewCampaign } from "../actions";

export const metadata = { title: "Campaign review" };

export default function Page() {
  return (
    <AdminPage title="Campaigns" subtitle="Approve campaigns before creators see them, and pause any that break the rules.">
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </AdminPage>
  );
}

const rate = (c: AdminCampaign) =>
  c.rate_max_kobo ? `${naira(c.rate_min_kobo / 100)}–${naira(c.rate_max_kobo / 100)}` : naira(c.rate_min_kobo / 100);

function Summary({ c, now }: { c: AdminCampaign; now: number }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <In href={`/campaigns/${c.slug}`}>{c.title}</In>
        {c.admin_paused && <Pill tone="red">Paused by Clipwave</Pill>}
        {!c.admin_paused && c.status === "paused" && <Pill tone="grey">Paused by brand</Pill>}
        {c.status === "live" && <Pill tone="green">Live</Pill>}
      </div>
      <p className="text-[13px] text-page-text-muted">
        <In href={`/b/${c.organizations.slug}`}>{c.organizations.name}</In>
        {c.organizations.verified ? " · verified" : " · not verified"} · {c.category} · <span className="text-money">{rate(c)}</span> per 1K · {naira(c.budget_kobo / 100)} budget · {ago(c.created_at, now)}
      </p>
      <span className="flex gap-1.5 text-page-text-muted">{c.platforms.map((p) => <PlatformIcon key={p} platform={p} className="size-3.5" />)}</span>
      {c.brief && <p className="line-clamp-3 text-[13px] leading-relaxed text-page-text">{c.brief}</p>}
      {c.review_note && <p className="text-xs text-[#dc2626] dark:text-[#f87171]">Note: {c.review_note}</p>}
    </div>
  );
}

async function Content() {
  const { review, running, now } = await getAdminCampaigns();
  return (
    <>
      <Section title="Waiting for review" count={review.length}>
        {review.length === 0 ? (
          <Empty title="All caught up" text="New campaigns land here when a brand submits them." />
        ) : review.map((c) => (
          <Item key={c.id}>
            <Summary c={c} now={now} />
            <div className="flex shrink-0 gap-2">
              <Decision label="Send back" act={reviewCampaign.bind(null, c.id, false)} note={{
                title: "Send back to the brand", label: "What should they change?", confirm: "Send back",
                placeholder: "e.g. The brief asks creators to hide that this is an ad. Please remove that line.",
              }} />
              <Decision label="Approve" tone="primary" act={reviewCampaign.bind(null, c.id, true)} />
            </div>
          </Item>
        ))}
      </Section>
      <Section title="Running" count={running.length}>
        {running.length === 0 ? (
          <Empty title="No live campaigns" text="Approved campaigns show here so you can pause one if needed." />
        ) : running.map((c) => (
          <Item key={c.id}>
            <Summary c={c} now={now} />
            <div className="flex shrink-0 gap-2">
              {c.admin_paused ? (
                <Decision label="Resume" tone="primary" act={pauseCampaign.bind(null, c.id, false)} />
              ) : c.status === "live" ? (
                <Decision label="Pause" tone="danger" act={pauseCampaign.bind(null, c.id, true)} note={{
                  title: "Pause this campaign", label: "Why? The brand sees this.", confirm: "Pause campaign",
                  placeholder: "e.g. Paused while we check reports of misleading claims in the brief.",
                }} />
              ) : null}
            </div>
          </Item>
        ))}
      </Section>
    </>
  );
}
