import type { Decimal } from "@/lib/api/shared/types";

export const DISCOUNT_TYPES = ["percentage", "fixed_amount"] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

export const DISCOUNT_SCOPES = ["all_products", "specific_products", "specific_categories", "specific_brands"] as const;
export type DiscountScope = (typeof DISCOUNT_SCOPES)[number];

export const DISCOUNT_SCOPE_LABELS: Record<DiscountScope, string> = {
  all_products: "All products",
  specific_products: "Specific products",
  specific_categories: "Specific categories",
  specific_brands: "Specific brands",
};

export type DiscountTargetType = "product" | "category" | "brand";

export type DiscountTarget = {
  id: string;
  discountId: string;
  targetType: DiscountTargetType;
  targetId: string;
};

export type Discount = {
  id: string;
  name: string;
  /** 3–50 of A-Z 0-9 _ -, upper-cased on write and at checkout. */
  code: string;
  description?: string | null;
  type: DiscountType;
  /** Sent as a number, returned as a decimal string. */
  discountValue: Decimal | number;
  scope?: DiscountScope;
  targets?: DiscountTarget[];
  /** Both are required on create. */
  startsAt: string;
  endsAt: string;
  isActive?: boolean;
  maxTotalUses?: number | null;
  maxUsesPerCustomer?: number | null;
  /** The running redemption count. */
  timesUsed?: number;
  /** Stored but unused by the API. */
  priority?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type DiscountState = "active" | "scheduled" | "expired" | "exhausted" | "disabled";

/** What the merchant wants to know: is this code working right now? */
export function discountState(discount: Discount, now = Date.now()): DiscountState {
  if (discount.isActive === false) return "disabled";
  if (discount.maxTotalUses && (discount.timesUsed ?? 0) >= discount.maxTotalUses) return "exhausted";
  if (discount.startsAt && new Date(discount.startsAt).getTime() > now) return "scheduled";
  if (discount.endsAt && new Date(discount.endsAt).getTime() < now) return "expired";
  return "active";
}

export const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  percentage: "Percentage off",
  fixed_amount: "Fixed amount off",
};
