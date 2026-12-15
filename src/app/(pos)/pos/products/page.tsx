import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getProductsAdmin } from "@/lib/api/product/service";
import { PosProductsList } from "@/components/pos/PosProductsList";

export const metadata: Metadata = { title: "POS Products" };

export default async function PosProductsPage() {
  const denied = await denyUnless("pos:view");
  if (denied) return denied;

  const productsRes = await getProductsAdmin();

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Products" description="Shared product catalogue — view stock levels and pricing." />
      <PosProductsList products={productsRes.data} />
    </div>
  );
}
