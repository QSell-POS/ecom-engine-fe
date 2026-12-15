import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getPosPurchases } from "@/lib/api/pos/service";
import { PurchaseReturnForm } from "@/components/pos/PurchaseReturnForm";

export const metadata: Metadata = { title: "Purchase Returns" };

export default async function PurchaseReturnsPage() {
  const denied = await denyUnless("purchases:view");
  if (denied) return denied;

  const purchases = await getPosPurchases();

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Purchase Returns" description="Return items to suppliers and issue debit notes." />
      <PurchaseReturnForm purchases={purchases} />
    </div>
  );
}
