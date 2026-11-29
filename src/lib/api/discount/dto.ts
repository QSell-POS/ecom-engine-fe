import type { DiscountScope, DiscountType } from "./types";

export type CreateDiscountPayload = {
  name: string;
  code: string;
  type: DiscountType;
  /** Number on the way in: 0.01–99999999, at most 2 decimals. */
  discountValue: number;
  scope?: DiscountScope;
  /** Required when scope is specific_products/categories/brands. */
  targetIds?: string[];
  /** Required ISO timestamps. */
  startsAt: string;
  endsAt: string;
  isActive?: boolean;
  maxTotalUses?: number;
  maxUsesPerCustomer?: number;
  description?: string;
};

export type UpdateDiscountPayload = {
  name?: string;
  description?: string;
  type?: DiscountType;
  discountValue?: number;
  startsAt?: string;
  endsAt?: string;
  isActive?: boolean;
  maxTotalUses?: number;
  maxUsesPerCustomer?: number;
  scope?: DiscountScope;
  targetIds?: string[];
};
