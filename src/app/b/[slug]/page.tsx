import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CampaignCard } from "@/components/campaign-card";
import { btn } from "@/components/brand-styles";
import { ArrowRightIcon, TelegramIcon, VerifiedIcon } from "@/components/icons";
import { BRAND_NAME } from "@/lib/brand";
import { naira, views } from "@/lib/format";
import type { Owner } from "@/lib/owners";
import { getOwner, getOwners } from "@/lib/data";

export async function generateStaticParams() {
  return (await getOwners()).map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/b/[slug]">) {
  const { slug } = await params;
  return { title: (await getOwner(slug))?.name ?? "Brand" };
}

export default function OwnerPage({ params }: PageProps<"/b/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-20 h-[161px] max-w-[1066px] rounded-[24px] bg-thumb-bg" />}>
      <OwnerContent params={params} />
    </Suspense>
  );
}

async function OwnerContent({ params }: { params: PageProps<"/b/[slug]">["params"] }) {
  const { slug } = await params;
  const o = await getOwner(slug);
  if (!o) notFound();
  const live = o.campaigns.filter((c) => c.paid < c.budget).length;
  const h = o.hue;

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-20 bg-page-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1066px] items-center justify-between px-4">
          <Link href="/discover" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-fg/[0.06] pl-2.5 pr-3.5 text-[13px] font-medium hover:bg-fg/10">
            <ArrowRightIcon className="size-3.5 rotate-180" /> All campaigns
          </Link>
          <Link href="/" className="text-sm font-semibold tracking-display">{BRAND_NAME}</Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1066px] px-4">
        <div
          className="h-[148px] rounded-[24px] lg:h-[161px]"
          style={{ background: `linear-gradient(135deg, hsl(${h} 70% 55%), #7C3AED 55%, hsl(${(h + 40) % 360} 60% 25%))` }}
        />
        <div
          className="-mt-[42px] ms-4 grid size-[84px] place-items-center rounded-[26px] border-4 border-page-bg text-3xl font-bold text-white lg:-mt-[54px] lg:ms-[22px] lg:size-[108px] lg:rounded-[32px] lg:text-4xl"
          style={{ background: `linear-gradient(135deg, hsl(${h} 75% 60%), hsl(${h} 70% 38%))` }}
        >
          {o.name[0]}
        </div>

        <div className="mt-3 ms-1 lg:ms-[22px]">
          <h1 className="flex items-center gap-1.5 text-2xl font-bold tracking-display">
            {o.name} {o.verified && <VerifiedIcon className="size-5 text-accent-400" />}
          </h1>
          <p className="mt-0.5 text-sm">
            <span className="font-semibold">{o.campaigns.length}</span>{" "}
            <span className="opacity-50">Campaign{o.campaigns.length === 1 ? "" : "s"} launched</span>
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <LinkCard
            icon={<TelegramIcon className="size-6" />}
            title={o.telegram.name}
            sub={`${o.telegram.members.toLocaleString()} members`}
            action="Join"
          />
          {o.website && (
            <LinkCard icon={<span className="text-lg font-bold">www</span>} title={o.website} sub="Official website" action="Visit" />
          )}
        </div>

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold tracking-display">Campaigns</h2>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(auto-fill,minmax(310px,1fr))]">
            {o.campaigns.map((c) => <CampaignCard key={c.id} c={c} />)}
          </div>
        </section>

        <Record o={o} live={live} />
      </main>
    </div>
  );
}

function LinkCard({ icon, title, sub, action }: { icon: React.ReactNode; title: string; sub: string; action: string }) {
  return (
    <div className="flex flex-1 items-center gap-4 rounded-[24px] border-[0.5px] border-fg/10 bg-gradient-to-b from-card-bg to-page-bg p-6">
      <span className="grid size-[46px] shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent-400">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{title}</p>
        <p className="text-sm text-page-text-muted">{sub}</p>
      </div>
      <button className={btn.secondary}>{action}</button>
    </div>
  );
}

function Record({ o, live }: { o: Owner; live: number }) {
  const stats: [string, string][] = [
    ["Budget spent", naira(o.spent)],
    ["Live now", String(live)],
    ["Views", views(o.views)],
    ["Listing since", o.since],
    ["Creators", o.creators.toLocaleString()],
    ["Last status change", o.lastChange],
  ];
  const faq: [string, string][] = [
    ["How do I get paid?", `Payouts are sent in naira to your saved Nigerian bank account once your clip's views are verified.`],
    ["Do all my views count?", "Only real views count. Bot and suspicious views are removed before payment."],
    ["Can I join more than one campaign?", `Yes. Join any of ${o.name}'s live campaigns that fit your content.`],
  ];
  return (
    <section className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-8">
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-display">About {o.name}</h2>
          <p className="text-[15px] leading-relaxed text-page-text-muted">{o.about}</p>
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-display">All public campaigns</h2>
          <ul className="divide-y divide-fg/[0.06] rounded-[20px] border-[0.5px] border-fg/10">
            {o.campaigns.map((c) => (
              <li key={c.id}>
                <Link href={`/campaigns/${c.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-fg/[0.03]">
                  <span className="truncate text-sm font-medium">{c.title}</span>
                  <span className="shrink-0 text-sm text-money">{naira(c.budget)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-display">Questions</h2>
          <div className="space-y-2">
            {faq.map(([q, a]) => (
              <details key={q} className="group rounded-[18px] border-[0.5px] border-fg/10 px-4 py-3">
                <summary className="cursor-pointer list-none text-[15px] font-medium">{q}</summary>
                <p className="mt-2 text-sm text-page-text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <aside className="h-fit rounded-[24px] border-[0.5px] border-fg/10 bg-card-bg p-5">
        <h2 className="mb-4 font-semibold">Campaign record</h2>
        <dl className="grid grid-cols-2 gap-4">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-page-text-muted">{k}</dt>
              <dd className={`mt-0.5 font-semibold ${k === "Budget spent" ? "text-money" : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </section>
  );
}
