import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getShift } from "@/lib/api/pos/service";
import { ShiftReviewPanel } from "@/components/pos/shift/shift-review-panel";

export const metadata: Metadata = { title: "Shift Review" };

export default async function ShiftReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await denyUnless("shifts:manage");
  if (denied) return denied;

  const shift = await getShift(id);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader
        title={`Review Shift — ${new Date(shift.startTime).toLocaleDateString()}`}
        description="Review expected cash breakdown and make a decision."
      />
      <ShiftReviewPanel shift={shift} />
    </div>
  );
}
