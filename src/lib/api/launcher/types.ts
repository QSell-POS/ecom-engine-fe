export type AppId = "commerce" | "pos" | "inventory" | "crm";

export type AppStatus = "active" | "inactive" | "trial";

export type ActivatedApp = {
  id: AppId;
  name: string;
  description: string;
  status: AppStatus;
  subscriptionId: string | null;
  activatedAt: string | null;
};

export type MarketplaceApp = {
  id: AppId;
  name: string;
  tagline: string;
  description: string;
  features: string[];
  monthlyPrice: string | null;
  yearlyPrice: string | null;
  currency: string;
  isActivated: boolean;
};

export const APP_META: Record<AppId, { name: string; tagline: string; description: string; icon: string; href: string }> = {
  commerce: {
    name: "Commerce",
    tagline: "Run your online store",
    description: "Storefront, themes, online orders, checkout, payments, and basic stock visibility.",
    icon: "🛒",
    href: "/dashboard",
  },
  pos: {
    name: "POS",
    tagline: "Fast in-person selling",
    description: "Checkout, barcode scanning, split payments, returns, register sessions, and purchase entry.",
    icon: "💳",
    href: "/pos/register",
  },
  inventory: {
    name: "Inventory",
    tagline: "Advanced stock control",
    description: "Warehouses, transfers, batch/serial tracking, removal strategies, purchasing, counts, and valuation.",
    icon: "📦",
    href: "/inventory",
  },
  crm: {
    name: "CRM",
    tagline: "Customer relationships",
    description: "Contact directory, Customer 360, leads, pipeline, activities, segmentation, and loyalty.",
    icon: "👥",
    href: "/crm",
  },
};
