import type { Metadata } from "next";
import { Suspense } from "react";
import { YourCampaigns } from "@/components/your-campaigns";
import { getMyJoined } from "@/lib/me-server";

export const metadata: Metadata = { title: "Campaigns" };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-4 mt-6 h-[420px] animate-[skel_1.6s_ease-in-out_infinite] rounded-2xl bg-fg/[0.04] sm:mx-5" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  return <YourCampaigns joinedCampaigns={await getMyJoined()} />;
}
