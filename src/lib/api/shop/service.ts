import "server-only";
import { randomUUID } from "node:crypto";
import { apiClient, apiList } from "@/lib/api/client";
import { buildQuery, type Address, type ListParams, type ListResponse } from "@/lib/api/shared/types";
import type { Order } from "@/lib/api/order/types";
import type { OrderReturn, ReturnEligibility } from "@/lib/api/returns/types";
import type { AddressPayload, CartItemPayload, PlaceOrderPayload, ShopLoginPayload, ShopRegisterPayload } from "./dto";
import type { PaymentInitiation, ShopCart, ShopCustomerSession, ShopRegisterResponse, ShopWishlistItem } from "./types";
import { CART_TAG, SHOP_ADDRESSES_TAG, SHOP_ORDERS_TAG, WISHLIST_TAG, shopOrderTag } from "./constants";

// Account: API key only, because the shopper has no token yet.
export async function registerShopCustomer(data: ShopRegisterPayload): Promise<ShopCustomerSession> {
  const response = await apiClient<ShopRegisterResponse>("/customers/register", { method: "POST", body: data, auth: "key" });
  // Register wraps its payload in `res`; login does not. Accept either, so a
  // backend fix does not break signup.
  return "res" in response ? response.res : response;
}

export async function loginShopCustomer(data: ShopLoginPayload) {
  return apiClient<ShopCustomerSession>("/customers/login", { method: "POST", body: data, auth: "key" });
}

// Cart. Lines are addressed by productId, and `qty` is a delta.
export async function getCart() {
  return apiClient<ShopCart>("/cart", { auth: "customer", tags: [CART_TAG], revalidate: false });
}

/** `qty: 2` adds two, `qty: -1` removes one. Reaching 0 drops the line. */
export async function changeCartItem(data: CartItemPayload) {
  return apiClient<ShopCart>("/cart/items", { method: "POST", body: data, auth: "customer" });
}

export async function removeCartItem(productId: string, productVariantId?: string) {
  const query = productVariantId ? `?productVariantId=${encodeURIComponent(productVariantId)}` : "";
  return apiClient<ShopCart>(`/cart/items/${productId}${query}`, { method: "DELETE", auth: "customer" });
}

export async function clearCart() {
  return apiClient<ShopCart>("/cart", { method: "DELETE", auth: "customer" });
}

// Orders. revalidate: 60 so a stale cache never persists beyond 60 s even if
// the admin's tag invalidation somehow misses; the admin action also calls
// updateTag(SHOP_ORDERS_TAG) / updateTag(shopOrderTag(id)) on every status change.
export async function getShopOrders(params?: ListParams): Promise<ListResponse<Order>> {
  // limit is capped at 50 here, tighter than elsewhere.
  return apiList<Order>(`/orders${buildQuery(params)}`, { auth: "customer", tags: [SHOP_ORDERS_TAG], revalidate: 60 });
}

export async function getShopOrder(id: string) {
  // 404 when the order belongs to another customer.
  return apiClient<Order>(`/orders/${id}`, { auth: "customer", tags: [shopOrderTag(id)], revalidate: 60, allow404: true });
}

/**
 * Checkout. The Idempotency-Key makes a retry after a timeout safe: without
 * one, the retry creates a second order.
 */
export async function placeShopOrder(data: PlaceOrderPayload, idempotencyKey?: string) {
  return apiClient<Order>("/orders", {
    method: "POST",
    body: data,
    auth: "customer",
    headers: { "Idempotency-Key": idempotencyKey ?? randomUUID() },
  });
}

export type DiscountPreviewResult =
  | { valid: true; code: string; name: string; type: string; amount: number }
  | { valid: false; error: string };

export async function previewDiscount(data: { discountCode: string; items: { productId: string; quantity: number }[] }) {
  return apiClient<DiscountPreviewResult>("/orders/discount-preview", { method: "POST", body: data, auth: "customer" });
}

/**
 * No body. Cancellable only while pending or confirmed — later is a 409
 * (NOT_CANCELLABLE), and an order with a captured payment is ORDER_PAID.
 */
export async function cancelShopOrder(id: string) {
  return apiClient<Order>(`/orders/${id}/cancel`, { method: "POST", auth: "customer" });
}

// Returns: a shopper's own requests on a delivered storefront order.
export async function getShopOrderReturns(orderId: string) {
  return apiClient<{ returns: OrderReturn[]; eligibility: ReturnEligibility }>(`/orders/${orderId}/returns`, { auth: "customer" });
}

export async function requestShopReturn(
  orderId: string,
  data: { type: string; items: { orderItemId: string; quantity: number }[]; reason: string; note?: string },
) {
  return apiClient<OrderReturn>(`/orders/${orderId}/returns`, { method: "POST", body: data, auth: "customer" });
}

export async function cancelShopReturn(orderId: string, returnId: string) {
  return apiClient<OrderReturn>(`/orders/${orderId}/returns/${returnId}/cancel`, { method: "POST", auth: "customer" });
}

// Payments: start, or retry a failed attempt. Neither takes a body. The order
// must still be pending — a COD order is created `confirmed`, so it has no
// payment step at all.
export async function initiatePayment(orderId: string) {
  return apiClient<PaymentInitiation>(`/payments/${orderId}/initiate`, { method: "POST", auth: "customer" });
}

export async function retryPayment(orderId: string) {
  return apiClient<PaymentInitiation>(`/payments/${orderId}/retry`, { method: "POST", auth: "customer" });
}

// Address book.
export async function getShopAddresses() {
  const response = await apiList<Address>("/address", { auth: "customer", tags: [SHOP_ADDRESSES_TAG], revalidate: false });
  return response.data;
}

export async function getShopAddress(id: string) {
  return apiClient<Address>(`/address/${id}`, { auth: "customer", revalidate: false, allow404: true });
}

export async function createShopAddress(data: AddressPayload) {
  return apiClient<Address>("/address", { method: "POST", body: data, auth: "customer" });
}

export async function updateShopAddress(id: string, data: Partial<AddressPayload>) {
  return apiClient<Address>(`/address/${id}`, { method: "PUT", body: data, auth: "customer" });
}

export async function deleteShopAddress(id: string) {
  return apiClient<null>(`/address/${id}`, { method: "DELETE", auth: "customer" });
}

/** No body. Clears the flag on the previous default. */
export async function setDefaultShopAddress(id: string) {
  return apiClient<Address>(`/address/${id}/default`, { method: "PATCH", auth: "customer" });
}

// Wishlist. One idempotent toggle handles the heart on and off.
export async function getWishlist() {
  const response = await apiList<ShopWishlistItem>("/wishlist", { auth: "customer", tags: [WISHLIST_TAG], revalidate: false });
  return response.data;
}

export async function toggleWishlist(productId: string) {
  return apiClient<ShopWishlistItem | { added?: boolean } | null>("/wishlist/toggle", { method: "POST", body: { productId }, auth: "customer" });
}

/** Keyed by wishlist entry id, not product id. */
export async function removeWishlistItem(id: string) {
  return apiClient<null>(`/wishlist/${id}`, { method: "DELETE", auth: "customer" });
}

export async function clearWishlist() {
  return apiClient<null>("/wishlist", { method: "DELETE", auth: "customer" });
}
