export type FeatureToggle = {
  id: string;
  featureKey: string;
  enabled: boolean;
  level: string;
  levelId: string | null;
  configValue: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export type FeatureToggleKey =
  | "register_sessions"
  | "blind_closing"
  | "credit_sales"
  | "loyalty_programme"
  | "stock_reservation"
  | "batch_tracking"
  | "serial_tracking"
  | "expiry_tracking";

/** The advanced features a store can opt into (Vision §14: opt-in, plain language, safe default). */
export const FEATURE_TOGGLES: { key: FeatureToggleKey; label: string; description: string; app: string }[] = [
  {
    key: "register_sessions",
    label: "Register sessions",
    description: "Open and close shifts per register so cash and accountability are tracked. Recommended for staffed shops.",
    app: "POS",
  },
  {
    key: "blind_closing",
    label: "Blind closing",
    description: "Staff enter the counted cash without seeing the expected amount first.",
    app: "POS",
  },
  {
    key: "credit_sales",
    label: "Credit sales",
    description: "Sell on account to customers with a due balance and optional credit limit.",
    app: "Commerce / POS",
  },
  {
    key: "loyalty_programme",
    label: "Loyalty programme",
    description: "Earn and redeem points on sales.",
    app: "CRM",
  },
  {
    key: "stock_reservation",
    label: "Stock reservation",
    description: "Hold stock for unpaid online orders for a limited time.",
    app: "Inventory",
  },
  {
    key: "batch_tracking",
    label: "Batch tracking",
    description: "Track stock by batch number (with optional manufacture and expiry dates).",
    app: "Inventory",
  },
  {
    key: "serial_tracking",
    label: "Serial tracking",
    description: "Track individual serial numbers for warranty and high-value items.",
    app: "Inventory",
  },
  {
    key: "expiry_tracking",
    label: "Expiry tracking",
    description: "Record expiry dates on stock and prioritise soonest-expiring items (FEFO).",
    app: "Inventory",
  },
];

export type FeatureToggleMap = Record<FeatureToggleKey, boolean>;
