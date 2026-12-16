"use server";

import { z } from "zod";
import { authActionClient } from "@/lib/safe-action";
import { apiList } from "@/lib/api/client";
import type { Product } from "@/lib/api/product/types";
import type { Contact } from "@/lib/api/contacts/types";
import type { Order } from "@/lib/api/order/types";
import { toAmount } from "@/lib/api/shared/types";
import { orderCustomerName } from "@/lib/api/order/types";

const SearchSchema = z.object({ query: z.string().trim().min(1).max(100) });

export type SearchResultType = "product" | "contact" | "order";
export type SearchResult = {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string | null;
  href: string;
};

/**
 * One query across the apps this user can see. Each source is independent:
 * a staff member without orders:view still gets product and contact matches,
 * and one source being down never blanks the rest.
 */
export const globalSearchAction = authActionClient
  .inputSchema(SearchSchema)
  .action(async ({ parsedInput }) => {
    const q = encodeURIComponent(parsedInput.query);
    const [products, contacts, orders] = await Promise.allSettled([
      apiList<Product>(`/admin/products?search=${q}&limit=5`, { auth: "owner", revalidate: false }),
      apiList<Contact>(`/admin/contacts?search=${q}&limit=5`, { auth: "owner", revalidate: false }),
      apiList<Order>(`/admin/orders?search=${q}&limit=5`, { auth: "owner", revalidate: false }),
    ]);

    const results: SearchResult[] = [];

    if (products.status === "fulfilled") {
      for (const product of products.value.data) {
        results.push({
          id: product.id,
          type: "product",
          title: product.name,
          subtitle: product.sku ? `SKU ${product.sku}` : null,
          href: `/products/${product.id}`,
        });
      }
    }
    if (contacts.status === "fulfilled") {
      for (const contact of contacts.value.data) {
        results.push({
          id: contact.id,
          type: "contact",
          title: contact.name,
          subtitle: [contact.phone, contact.email].filter(Boolean).join(" · ") || contact.businessName || null,
          href: `/customers?contact=${contact.id}`,
        });
      }
    }
    if (orders.status === "fulfilled") {
      for (const order of orders.value.data) {
        const name = orderCustomerName(order);
        results.push({
          id: order.id,
          type: "order",
          title: order.orderNumber,
          subtitle: [name, `${toAmount(order.totalAmount).toFixed(2)}`].filter(Boolean).join(" · "),
          href: `/orders?open=${order.id}`,
        });
      }
    }

    return { results };
  });
