export const PLANS_TAG = "plans";
export const TENANTS_TAG = "tenants";
export const SUBSCRIPTION_TAG = "subscription";
export const ENTITLEMENTS_TAG = "entitlements";
export const USAGE_TAG = "usage";

export const ENTITLEMENT_KEYS = {
  ANALYTICS_HISTORY_DAYS: "analytics_history_days",
  MAX_PRODUCTS: "max_products",
  MAX_CATEGORIES: "max_categories",
  INVENTORY_TRACKING: "inventory_tracking",
  MEDIA_STORAGE_MB: "media_storage_mb",
  MAX_MONTHLY_ORDERS: "max_monthly_orders",
  MANUAL_ORDER_CREATION: "manual_order_creation",
  MAX_CUSTOMERS: "max_customers",
  PAYMENT_GATEWAYS: "payment_gateways",
  MAX_ACTIVE_DISCOUNTS: "max_active_discounts",
  MAX_DELIVERY_ZONES: "max_delivery_zones",
  CHAT_CHANNELS: "chat_channels",
  MAX_MONTHLY_CONVERSATIONS: "max_monthly_conversations",
  PRODUCT_REVIEWS: "product_reviews",
  THEME_TIER_ACCESS: "theme_tier_access",
  CUSTOM_DOMAIN: "custom_domain",
  REMOVE_PLATFORM_BRANDING: "remove_platform_branding",
  MAX_STAFF_USERS: "max_staff_users",
  CUSTOM_ROLES_RBAC: "custom_roles_rbac",
  AUDIT_LOG_ACCESS: "audit_log_access",
} as const;

export type EntitlementKey = (typeof ENTITLEMENT_KEYS)[keyof typeof ENTITLEMENT_KEYS];

export const ENTITLEMENT_LABELS: Record<string, string> = {
  analytics_history_days: "Analytics history (days)",
  max_products: "Products",
  max_categories: "Categories",
  inventory_tracking: "Inventory tracking",
  media_storage_mb: "Media storage",
  max_monthly_orders: "Monthly orders",
  manual_order_creation: "Manual order creation",
  max_customers: "Customers",
  payment_gateways: "Payment gateways",
  max_active_discounts: "Active discounts",
  max_delivery_zones: "Delivery zones",
  chat_channels: "Chat channels",
  max_monthly_conversations: "Monthly conversations",
  product_reviews: "Product reviews",
  theme_tier_access: "Theme access",
  custom_domain: "Custom domain",
  remove_platform_branding: "Remove branding",
  max_staff_users: "Staff users",
  custom_roles_rbac: "Custom roles",
  audit_log_access: "Audit log",
};
