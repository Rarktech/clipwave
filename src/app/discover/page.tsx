import type { Metadata } from "next";
import { DiscoverView } from "@/components/discover-view";
import { buildRows } from "@/lib/campaigns";
import { getCampaigns } from "@/lib/data";

export const metadata: Metadata = { title: "Discover" };

export default async function DiscoverPage() {
  const campaigns = await getCampaigns();
  const top10 = [...campaigns].sort((a, b) => b.paid - a.paid).slice(0, 10);
  return <DiscoverView featured={campaigns.slice(0, 4)} top10={top10} rows={buildRows(campaigns)} />;
}
