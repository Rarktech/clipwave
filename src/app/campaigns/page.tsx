import type { Metadata } from "next";
import { YourCampaigns } from "@/components/your-campaigns";

export const metadata: Metadata = { title: "Campaigns" };

export default function Page() {
  return <YourCampaigns />;
}
