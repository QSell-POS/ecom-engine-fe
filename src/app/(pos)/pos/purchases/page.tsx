import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getPosPurchases } from "@/lib/api/pos/service";
import { getProductsAdmin } from "@/lib/api/product/service";
import { PurchasesPageClient } from "@/components/pos/PurchasesPageClient";

export const metadata: Metadata = { title: "POS Purchases" };

export default async function PurchasesPage() {
  const denied = await denyUnless("purchases:view");
  if (denied) return denied;

  const [purchases, productsRes] = await Promise.all([
    getPosPurchases(),
    getProductsAdmin(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Purchases" description="Simple purchase entries from suppliers." />
      <PurchasesPageClient purchases={purchases} products={productsRes.data} />
    </div>
  );
}
