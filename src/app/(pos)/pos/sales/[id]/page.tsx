import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getPosSale } from "@/lib/api/pos/service";
import { SaleDetail } from "@/components/pos/SaleDetail";

export const metadata: Metadata = { title: "Sale Detail" };

export default async function SaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await denyUnless("pos:view");
  if (denied) return denied;

  const sale = await getPosSale(id);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader
        title={`Sale ${sale.billNumber ?? id.slice(0, 8)}`}
        description="Payment breakdown, return status, and linked credit notes."
      />
      <SaleDetail sale={sale} />
    </div>
  );
}
