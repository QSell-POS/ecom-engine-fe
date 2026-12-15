import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getShift, getCashEvents } from "@/lib/api/pos/service";
import { ShiftDetail } from "@/components/pos/ShiftDetail";

export const metadata: Metadata = { title: "Shift Detail" };

export default async function ShiftDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await denyUnless("shifts:view");
  if (denied) return denied;

  const [shift, cashEvents] = await Promise.all([getShift(id), getCashEvents(id)]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader
        title={`Shift — ${new Date(shift.startTime).toLocaleDateString()}`}
        description="Cash breakdown, events, close shift, and explain difference."
      />
      <ShiftDetail shift={shift} cashEvents={cashEvents} />
    </div>
  );
}
