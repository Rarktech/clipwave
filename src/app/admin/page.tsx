import Link from "next/link";
import { Suspense } from "react";
import { AdminPage, Empty, Section, Skeleton, ago } from "@/components/admin-bits";
import { getOverview, who } from "@/lib/admin";

export const metadata = { title: "Admin" };

export default function Page() {
  return (
    <AdminPage title="Admin" subtitle="What needs a decision, and what the team decided recently.">
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </AdminPage>
  );
}

const ACTION: Record<string, string> = {
  campaign_approved: "approved a campaign", campaign_changes: "sent a campaign back", campaign_paused: "paused a campaign",
  campaign_resumed: "resumed a campaign", brand_verified: "verified a brand", brand_declined: "declined a brand",
  clip_approved: "approved a clip", clip_rejected: "rejected a clip", clip_flagged: "flagged a clip",
  dispute_upheld: "accepted an appeal", dispute_denied: "turned down an appeal",
};

async function Content() {
  const { overview: o, log, now } = await getOverview();
  const todo = [
    { label: "Campaigns to review", n: o.campaigns_in_review, href: "/admin/campaigns", hint: "Brands waiting to go live" },
    { label: "Brands to verify", n: o.brands_pending, href: "/admin/brands", hint: `${o.brands_unverified} unverified in total` },
    { label: "Flagged clips", n: o.clips_flagged, href: "/admin/clips", hint: "Suspicious views, earnings on hold" },
    { label: "Open appeals", n: o.disputes_open, href: "/admin/disputes", hint: "Creators disputing a rejection" },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {todo.map((t) => (
          <Link key={t.href} href={t.href} className="surface group flex flex-col gap-1 rounded-2xl p-4 transition-colors hover:bg-fg/[0.04]">
            <span className="text-[13px] text-page-text-muted">{t.label}</span>
            <span className={`text-3xl font-semibold tracking-display ${t.n ? "text-page-text" : "text-page-text-muted"}`}>{t.n}</span>
            <span className="text-xs text-page-text-muted">{t.hint}</span>
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-page-text-muted">
        <span><b className="font-semibold text-page-text">{o.campaigns_live}</b> live campaigns</span>
        <span><b className="font-semibold text-page-text">{o.creators.toLocaleString("en-NG")}</b> creators</span>
        <span><b className="font-semibold text-page-text">{o.brands.toLocaleString("en-NG")}</b> brands</span>
      </div>
      <Section title="Recent decisions">
        {log.length === 0 ? (
          <Empty title="Nothing yet" text="Every approval, rejection, pause and verification is logged here with who did it." />
        ) : (
          <ul className="surface divide-y divide-fg/[0.06] rounded-2xl">
            {log.map((a) => (
              <li key={a.id} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-3">
                <span className="text-sm text-page-text">
                  <b className="font-semibold">{who(a.profiles)}</b> {ACTION[a.action] ?? a.action.replace(/_/g, " ")}
                </span>
                {a.note && <span className="min-w-0 flex-1 truncate text-[13px] text-page-text-muted">“{a.note}”</span>}
                <span className="shrink-0 text-xs text-page-text-muted sm:ms-auto">{ago(a.created_at, now)}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
