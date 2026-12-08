import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { CreateProductButton } from "@/components/product/CreateProductButton";
import { ProductsGrid } from "@/components/product/ProductsGrid";
import { productColumns } from "@/lib/api/product/grid";
import { productFacets, queryProducts } from "@/lib/api/product/grid-server";
import { parseQuery } from "@/lib/data-grid";
import { denyUnless } from "@/lib/api/rbac/access";
import { Can } from "@/components/auth/PermissionsProvider";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const denied = await denyUnless("products:view");
  if (denied) return denied;

  const raw = await searchParams;
  const params = new URLSearchParams(
    Object.entries(raw).flatMap(([key, value]) => (typeof value === "string" ? [[key, value]] : [])),
  );
  // First page rendered on the server for the exact URL, so there's no loading flash.
  // If the API is down, render the grid anyway: it shows its own error + retry.
  const [initialResult, facets] = await Promise.all([
    queryProducts(parseQuery(params, productColumns)).catch(() => undefined),
    productFacets().catch(() => ({})),
  ]);

  return (
    <>
      <PageHeader
        title="Products"
        description="Everything you sell, with pricing and stock at a glance."
        actions={
          <Can I="products:create">
            <CreateProductButton />
          </Can>
        }
      />
      <ProductsGrid initialResult={initialResult} facets={facets} />
    </>
  );
}
