import { toAmount, type Decimal } from "@/lib/api/shared/types";
import type { Product } from "@/lib/api/product/types";
import type { CustomerStatus } from "@/lib/api/customer/types";

/**
 * The shopper surface: x-api-key **and** the customer JWT. Dropping either is
 * a 401. The owner and customer tokens are not interchangeable — they carry a
 * `typ` claim — so they are kept in separate cookies.
 */
export type ShopCustomer = {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string | null;
  status?: CustomerStatus;
  createdAt?: string;
};

export type ShopCustomerSession = { customer: ShopCustomer; accessToken: string };

/**
 * Register nests its payload one level deeper than login does — the wrapper
 * key is literally `res`. A controller slip, so guard against it vanishing in
 * a later release rather than relying on it.
 */
export type ShopRegisterResponse = { res: ShopCustomerSession } | ShopCustomerSession;

/**
 * Cart lines embed the trimmed storefront product: prices are decimal strings
 * and stock is the boolean `inStock`, with no counts.
 */
export type ShopProduct = Pick<Product, "id" | "name" | "slug" | "sellingPrice" | "compareAtPrice" | "media" | "inStock" | "variants">;

export type ShopCartItem = {
  id: string;
  productId: string;
  productVariantId?: string | null;
  quantity: number;
  product?: ShopProduct;
};

/** No server-computed totals: the cart is lines only, and checkout prices it. */
export type ShopCart = {
  id: string;
  customerId: string;
  items: ShopCartItem[];
  createdAt?: string;
  updatedAt?: string;
};

export type ShopWishlistItem = {
  id: string;
  productId: string;
  /** `isAvailable` mirrors the product's isActive, not its stock. */
  product?: ShopProduct & { isAvailable?: boolean };
  createdAt?: string;
};

/**
 * POST /payments/:orderId/initiate and /retry.
 *
 * Khalti returns a `redirectUrl` the shopper is sent to.
 * eSewa ePay v2 returns `formAction` + `formFields` — the frontend builds a
 * hidden form and POSTs the shopper to eSewa's payment page.
 * At least one of `redirectUrl` or `formAction` is always present.
 */
export type PaymentInitiation = {
  redirectUrl: string | null;
  /** eSewa ePay v2: the gateway URL to POST the form to. */
  formAction?: string;
  /** eSewa ePay v2: hidden form fields including the HMAC signature. */
  formFields?: Record<string, string>;
  /** Khalti only. */
  details?: { pidx?: string; expiresAt?: string; expiresIn?: number };
};

/**
 * The API computes no cart totals, so this is the client's running subtotal.
 * Checkout is the authority on what is actually owed.
 */
export function cartSubtotal(cart: ShopCart | null | undefined): number {
  return (cart?.items ?? []).reduce((sum, item) => sum + toAmount(item.product?.sellingPrice as Decimal) * item.quantity, 0);
}

export function cartItemCount(cart: ShopCart | null | undefined): number {
  return (cart?.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
}
