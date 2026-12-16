export type PlanStatus = "active" | "draft" | "archived";
export type PriceCurrency = "NPR" | "INR" | "USD";
export type PriceInterval = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "expired";
export type EntitlementRuleType = "numeric" | "boolean" | "multi_select" | "tier";

export type PlanPrice = {
  id: string;
  planId: string;
  currency: PriceCurrency;
  interval: PriceInterval;
  amount: string;
  trialDays: number;
};

export type PlanEntitlement = {
  id: string;
  planId: string;
  key: string;
  ruleType: EntitlementRuleType;
  valueNumeric: number | null;
  valueBoolean: boolean | null;
  valueList: string[] | null;
};

export type SubscriptionPlan = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: PlanStatus;
  /** The app this plan covers, or null for a platform-wide plan. */
  app: string | null;
  showOnLandingPage: boolean;
  isDefault: boolean;
  sortOrder: number;
  prices: PlanPrice[];
  entitlements: PlanEntitlement[];
  createdAt: string;
  updatedAt: string;
};

export type EntitlementOverride = {
  key: string;
  valueNumeric?: number | null;
  valueBoolean?: boolean | null;
  valueList?: string[] | null;
};

export type TenantSubscription = {
  id: string;
  tenantId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialEndsAt: string | null;
  canceledAt: string | null;
  gracePeriodDays: number;
  overrideEntitlements: EntitlementOverride[] | null;
  plan?: SubscriptionPlan;
  createdAt: string;
  updatedAt: string;
};

export type ResolvedEntitlement = {
  key: string;
  ruleType: EntitlementRuleType;
  valueNumeric: number | null;
  valueBoolean: boolean | null;
  valueList: string[] | null;
  overridden: boolean;
};

export type UsageMeter = {
  key: string;
  limit: number | null;
  used: number;
  remaining: number | null;
  unlimited: boolean;
};

export type PriceInput = { currency: PriceCurrency; interval: PriceInterval; amount: number; trialDays?: number };
export type EntitlementInput = { key: string; ruleType: EntitlementRuleType; valueNumeric?: number | null; valueBoolean?: boolean | null; valueList?: string[] | null };

export type CreatePlanPayload = {
  name: string;
  slug: string;
  description?: string | null;
  status?: PlanStatus;
  app?: string | null;
  showOnLandingPage?: boolean;
  isDefault?: boolean;
  sortOrder?: number;
  prices?: PriceInput[];
  entitlements?: EntitlementInput[];
};

export type UpdatePlanPayload = Partial<CreatePlanPayload>;

export type AssignPlanPayload = {
  tenantId: string;
  planId: string;
  overrides?: EntitlementOverride[];
};

export type CreateTenantPayload = {
  name: string;
  subdomain: string;
  adminEmail: string;
  adminName: string;
  password: string;
  planId: string;
};
