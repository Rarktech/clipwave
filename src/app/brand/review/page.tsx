import { PageTitle } from "@/components/brand-ui";
import { ReviewQueue } from "@/components/review-queue";

export const metadata = { title: "Review queue" };

export default function Page() {
  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-5">
      <PageTitle title="Review queue" subtitle="Approve clips to start paying for their views. Rejected creators see your reason." />
      <ReviewQueue />
    </div>
  );
}
