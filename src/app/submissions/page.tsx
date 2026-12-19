import { Suspense } from "react";
import { SubmissionsView } from "@/components/submissions-view";
import { getMySubmissions } from "@/lib/me-server";

export const metadata = { title: "Your submissions" };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-4 mt-6 h-[420px] animate-[skel_1.6s_ease-in-out_infinite] rounded-2xl bg-fg/[0.04] sm:mx-5" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  return <SubmissionsView submissions={await getMySubmissions()} />;
}
