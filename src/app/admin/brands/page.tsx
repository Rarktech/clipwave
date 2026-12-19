import { Suspense } from "react";
import { AdminPage, Empty, Ext, In, Item, Pill, Section, Skeleton, ago } from "@/components/admin-bits";
import { Decision } from "@/components/admin-ui";
import { getAdminBrands, type AdminBrand } from "@/lib/admin";
import { reviewBrand } from "../actions";

export const metadata = { title: "Brand verification" };

export default function Page() {
  return (
    <AdminPage title="Brands" subtitle="Check business details before a brand gets the verified badge.">
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </AdminPage>
  );
}

function Row({ b, now }: { b: AdminBrand; now: number }) {
  return (
    <Item>
      <span className="size-10 shrink-0 rounded-xl" style={{ background: `linear-gradient(135deg, hsl(${b.hue} 80% 62%), hsl(${(b.hue + 40) % 360} 70% 42%))` }} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <In href={`/b/${b.slug}`}>{b.name}</In>
          {b.verified ? <Pill tone="green">Verified</Pill> : b.kyb === "pending" ? <Pill tone="amber">Waiting</Pill> : <Pill tone="grey">Not submitted</Pill>}
        </div>
        <p className="text-[13px] text-page-text-muted">
          {[b.kind, b.category].filter(Boolean).join(" · ") || "No details"} · joined {ago(b.created_at, now)}
        </p>
        <p className="text-[13px] text-page-text">
          RC number: <b className="font-semibold">{b.rc_number ?? "not given"}</b>
          {b.website && <> · <Ext href={b.website}>{b.website.replace(/^https?:\/\//, "")}</Ext></>}
        </p>
        {b.kyb_note && <p className="text-xs text-[#dc2626] dark:text-[#f87171]">Last note: {b.kyb_note}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        {b.verified ? (
          <Decision label="Remove badge" tone="danger" act={reviewBrand.bind(null, b.id, false)} note={{
            title: `Remove ${b.name}'s badge`, label: "Why? The brand sees this.", confirm: "Remove badge",
            placeholder: "e.g. The registration number belongs to a different company.",
          }} />
        ) : (
          <>
            {b.kyb === "pending" && (
              <Decision label="Decline" act={reviewBrand.bind(null, b.id, false)} note={{
                title: `Decline ${b.name}`, label: "What is missing?", confirm: "Decline",
                placeholder: "e.g. We couldn't find this RC number on the CAC register. Please check it.",
              }} />
            )}
            <Decision label="Verify" tone="primary" act={reviewBrand.bind(null, b.id, true)} />
          </>
        )}
      </div>
    </Item>
  );
}

async function Content() {
  const { brands, now } = await getAdminBrands();
  const waiting = brands.filter((b) => !b.verified && b.kyb === "pending");
  const others = brands.filter((b) => !b.verified && b.kyb !== "pending");
  const verified = brands.filter((b) => b.verified);
  return (
    <>
      <Section title="Waiting for verification" count={waiting.length}>
        {waiting.length === 0 ? <Empty title="All caught up" text="Brands that add an RC number during sign-up show up here." />
          : waiting.map((b) => <Row key={b.id} b={b} now={now} />)}
      </Section>
      {others.length > 0 && (
        <Section title="Not verified" count={others.length}>
          {others.map((b) => <Row key={b.id} b={b} now={now} />)}
        </Section>
      )}
      <Section title="Verified" count={verified.length}>
        {verified.length === 0 ? <Empty title="None yet" text="Verified brands show the badge on their campaigns." />
          : verified.map((b) => <Row key={b.id} b={b} now={now} />)}
      </Section>
    </>
  );
}
