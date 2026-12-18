import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CampaignManage } from "@/components/campaign-manage";
import { getOwnedCampaign, ownedCampaigns } from "@/lib/owner";

export function generateStaticParams() {
  return ownedCampaigns.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/brand/campaigns/[id]">) {
  const { id } = await params;
  return { title: getOwnedCampaign(id)?.title ?? "Campaign" };
}

export default function Page({ params }: PageProps<"/brand/campaigns/[id]">) {
  return (
    <Suspense fallback={<div className="m-5 h-40 animate-[skel_1.6s_ease-in-out_infinite] rounded-2xl bg-thumb-bg" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/brand/campaigns/[id]">["params"] }) {
  const { id } = await params;
  const c = getOwnedCampaign(id);
  if (!c) notFound();
  return <CampaignManage campaign={c} />;
}
