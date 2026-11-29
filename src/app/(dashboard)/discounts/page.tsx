import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { CreateDiscountButton } from "@/components/discount/DiscountFormDialog";
import { DiscountsGrid } from "@/components/discount/DiscountsGrid";
import { getDiscounts } from "@/lib/api/discount/service";
import { getProductsAdmin } from "@/lib/api/product/service";
import { getCategoriesAdmin } from "@/lib/api/category/service";
import { getBrandsAdmin } from "@/lib/api/brand/service";
import { loadAllPages } from "@/lib/api/shared/types";
import { denyUnless } from "@/lib/api/rbac/access";
import { Can } from "@/components/auth/PermissionsProvider";

export const metadata: Metadata = { title: "Discounts" };

export default async function DiscountsPage() {
  const denied = await denyUnless("discounts:view");
  if (denied) return denied;

  const empty = { data: [] };
  const [discounts, products, categories, brands] = await Promise.all([
    loadAllPages(getDiscounts),
    getProductsAdmin({ limit: 200 }).catch(() => empty),
    getCategoriesAdmin({ limit: 200 }).catch(() => empty),
    getBrandsAdmin({ limit: 200 }).catch(() => empty),
  ]);

  const lists = {
    products: (products.data ?? []).map((p) => ({ id: p.id, name: p.name })),
    categories: (categories.data ?? []).map((c) => ({ id: c.id, name: c.name })),
    brands: (brands.data ?? []).map((b) => ({ id: b.id, name: b.name })),
  };

  return (
    <>
      <PageHeader
        title="Discounts"
        description="Codes customers enter at checkout."
        actions={
          <Can I="discounts:manage">
            <CreateDiscountButton lists={lists} />
          </Can>
        }
      />
      <DiscountsGrid discounts={discounts} lists={lists} />
    </>
  );
}
