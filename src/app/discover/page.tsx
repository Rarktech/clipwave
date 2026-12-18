import type { Metadata } from "next";
import { DiscoverView } from "@/components/discover-view";
import { campaigns, featured, rows } from "@/lib/campaigns";

export const metadata: Metadata = { title: "Discover" };

export default function DiscoverPage() {
  const top10 = [...campaigns].sort((a, b) => b.paid - a.paid).slice(0, 10);
  return <DiscoverView featured={featured} top10={top10} rows={rows} />;
}
