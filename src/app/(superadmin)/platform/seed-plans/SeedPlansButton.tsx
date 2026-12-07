"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPlanAction } from "@/lib/api/subscription/action";
import type { CreatePlanPayload } from "@/lib/api/subscription/types";
import { Button } from "@/components/ui/button";

const PLANS_TO_SEED: CreatePlanPayload[] = [
  {
    name: "Free",
    slug: "free",
    description: "Get started at no cost. Perfect for trying things out.",
    status: "active",
    showOnLandingPage: true,
    isDefault: true,
    sortOrder: 0,
    prices: [
      { currency: "NPR", interval: "monthly", amount: 0 },
      { currency: "NPR", interval: "yearly", amount: 0 },
      { currency: "INR", interval: "monthly", amount: 0 },
      { currency: "INR", interval: "yearly", amount: 0 },
      { currency: "USD", interval: "monthly", amount: 0 },
      { currency: "USD", interval: "yearly", amount: 0 },
    ],
    entitlements: [
      { key: "max_products", ruleType: "numeric", valueNumeric: 10 },
      { key: "max_categories", ruleType: "numeric", valueNumeric: 5 },
      { key: "inventory_tracking", ruleType: "boolean", valueBoolean: true },
      { key: "media_storage_mb", ruleType: "numeric", valueNumeric: 100 },
      { key: "max_monthly_orders", ruleType: "numeric", valueNumeric: 25 },
      { key: "manual_order_creation", ruleType: "boolean", valueBoolean: false },
      { key: "max_customers", ruleType: "numeric", valueNumeric: 100 },
      { key: "payment_gateways", ruleType: "multi_select", valueList: ["esewa"] },
      { key: "max_active_discounts", ruleType: "numeric", valueNumeric: 2 },
      { key: "max_delivery_zones", ruleType: "numeric", valueNumeric: 1 },
      { key: "chat_channels", ruleType: "multi_select", valueList: [] },
      { key: "max_monthly_conversations", ruleType: "numeric", valueNumeric: 0 },
      { key: "product_reviews", ruleType: "boolean", valueBoolean: false },
      { key: "theme_tier_access", ruleType: "tier", valueList: ["free"] },
      { key: "custom_domain", ruleType: "boolean", valueBoolean: false },
      { key: "remove_platform_branding", ruleType: "boolean", valueBoolean: false },
      { key: "max_staff_users", ruleType: "numeric", valueNumeric: 1 },
      { key: "custom_roles_rbac", ruleType: "boolean", valueBoolean: false },
      { key: "audit_log_access", ruleType: "boolean", valueBoolean: false },
      { key: "analytics_history_days", ruleType: "numeric", valueNumeric: 7 },
    ],
  },
  {
    name: "Starter",
    slug: "starter",
    description: "Everything you need to launch your first online store.",
    status: "active",
    showOnLandingPage: true,
    isDefault: false,
    sortOrder: 1,
    prices: [
      { currency: "NPR", interval: "monthly", amount: 999, trialDays: 14 },
      { currency: "NPR", interval: "yearly", amount: 9990, trialDays: 14 },
      { currency: "INR", interval: "monthly", amount: 599, trialDays: 14 },
      { currency: "INR", interval: "yearly", amount: 5990, trialDays: 14 },
      { currency: "USD", interval: "monthly", amount: 9, trialDays: 14 },
      { currency: "USD", interval: "yearly", amount: 90, trialDays: 14 },
    ],
    entitlements: [
      { key: "max_products", ruleType: "numeric", valueNumeric: 50 },
      { key: "max_categories", ruleType: "numeric", valueNumeric: 10 },
      { key: "inventory_tracking", ruleType: "boolean", valueBoolean: true },
      { key: "media_storage_mb", ruleType: "numeric", valueNumeric: 500 },
      { key: "max_monthly_orders", ruleType: "numeric", valueNumeric: 100 },
      { key: "manual_order_creation", ruleType: "boolean", valueBoolean: false },
      { key: "max_customers", ruleType: "numeric", valueNumeric: 500 },
      { key: "payment_gateways", ruleType: "multi_select", valueList: ["esewa", "khalti"] },
      { key: "max_active_discounts", ruleType: "numeric", valueNumeric: 5 },
      { key: "max_delivery_zones", ruleType: "numeric", valueNumeric: 3 },
      { key: "chat_channels", ruleType: "multi_select", valueList: ["messenger"] },
      { key: "max_monthly_conversations", ruleType: "numeric", valueNumeric: 50 },
      { key: "product_reviews", ruleType: "boolean", valueBoolean: true },
      { key: "theme_tier_access", ruleType: "tier", valueList: ["free"] },
      { key: "custom_domain", ruleType: "boolean", valueBoolean: false },
      { key: "remove_platform_branding", ruleType: "boolean", valueBoolean: false },
      { key: "max_staff_users", ruleType: "numeric", valueNumeric: 2 },
      { key: "custom_roles_rbac", ruleType: "boolean", valueBoolean: false },
      { key: "audit_log_access", ruleType: "boolean", valueBoolean: false },
      { key: "analytics_history_days", ruleType: "numeric", valueNumeric: 30 },
    ],
  },
  {
    name: "Growth",
    slug: "growth",
    description: "Scale your store with more products, staff, and powerful features. Most popular.",
    status: "active",
    showOnLandingPage: true,
    isDefault: false,
    sortOrder: 2,
    prices: [
      { currency: "NPR", interval: "monthly", amount: 2499, trialDays: 14 },
      { currency: "NPR", interval: "yearly", amount: 24990, trialDays: 14 },
      { currency: "INR", interval: "monthly", amount: 1499, trialDays: 14 },
      { currency: "INR", interval: "yearly", amount: 14990, trialDays: 14 },
      { currency: "USD", interval: "monthly", amount: 29, trialDays: 14 },
      { currency: "USD", interval: "yearly", amount: 290, trialDays: 14 },
    ],
    entitlements: [
      { key: "max_products", ruleType: "numeric", valueNumeric: 500 },
      { key: "max_categories", ruleType: "numeric", valueNumeric: 50 },
      { key: "inventory_tracking", ruleType: "boolean", valueBoolean: true },
      { key: "media_storage_mb", ruleType: "numeric", valueNumeric: 2000 },
      { key: "max_monthly_orders", ruleType: "numeric", valueNumeric: 1000 },
      { key: "manual_order_creation", ruleType: "boolean", valueBoolean: true },
      { key: "max_customers", ruleType: "numeric", valueNumeric: 5000 },
      { key: "payment_gateways", ruleType: "multi_select", valueList: ["esewa", "khalti", "stripe"] },
      { key: "max_active_discounts", ruleType: "numeric", valueNumeric: 25 },
      { key: "max_delivery_zones", ruleType: "numeric", valueNumeric: 10 },
      { key: "chat_channels", ruleType: "multi_select", valueList: ["messenger", "instagram", "whatsapp"] },
      { key: "max_monthly_conversations", ruleType: "numeric", valueNumeric: 500 },
      { key: "product_reviews", ruleType: "boolean", valueBoolean: true },
      { key: "theme_tier_access", ruleType: "tier", valueList: ["free", "premium"] },
      { key: "custom_domain", ruleType: "boolean", valueBoolean: true },
      { key: "remove_platform_branding", ruleType: "boolean", valueBoolean: false },
      { key: "max_staff_users", ruleType: "numeric", valueNumeric: 5 },
      { key: "custom_roles_rbac", ruleType: "boolean", valueBoolean: true },
      { key: "audit_log_access", ruleType: "boolean", valueBoolean: true },
      { key: "analytics_history_days", ruleType: "numeric", valueNumeric: 90 },
    ],
  },
  {
    name: "Pro",
    slug: "pro",
    description: "Unlimited everything. For high-volume stores that need full control.",
    status: "active",
    showOnLandingPage: true,
    isDefault: false,
    sortOrder: 3,
    prices: [
      { currency: "NPR", interval: "monthly", amount: 4999, trialDays: 14 },
      { currency: "NPR", interval: "yearly", amount: 49990, trialDays: 14 },
      { currency: "INR", interval: "monthly", amount: 2999, trialDays: 14 },
      { currency: "INR", interval: "yearly", amount: 29990, trialDays: 14 },
      { currency: "USD", interval: "monthly", amount: 79, trialDays: 14 },
      { currency: "USD", interval: "yearly", amount: 790, trialDays: 14 },
    ],
    entitlements: [
      { key: "max_products", ruleType: "numeric", valueNumeric: -1 },
      { key: "max_categories", ruleType: "numeric", valueNumeric: -1 },
      { key: "inventory_tracking", ruleType: "boolean", valueBoolean: true },
      { key: "media_storage_mb", ruleType: "numeric", valueNumeric: 10000 },
      { key: "max_monthly_orders", ruleType: "numeric", valueNumeric: -1 },
      { key: "manual_order_creation", ruleType: "boolean", valueBoolean: true },
      { key: "max_customers", ruleType: "numeric", valueNumeric: -1 },
      { key: "payment_gateways", ruleType: "multi_select", valueList: ["esewa", "khalti", "stripe", "paypal"] },
      { key: "max_active_discounts", ruleType: "numeric", valueNumeric: -1 },
      { key: "max_delivery_zones", ruleType: "numeric", valueNumeric: -1 },
      { key: "chat_channels", ruleType: "multi_select", valueList: ["messenger", "instagram", "whatsapp", "viber"] },
      { key: "max_monthly_conversations", ruleType: "numeric", valueNumeric: -1 },
      { key: "product_reviews", ruleType: "boolean", valueBoolean: true },
      { key: "theme_tier_access", ruleType: "tier", valueList: ["free", "premium", "exclusive"] },
      { key: "custom_domain", ruleType: "boolean", valueBoolean: true },
      { key: "remove_platform_branding", ruleType: "boolean", valueBoolean: true },
      { key: "max_staff_users", ruleType: "numeric", valueNumeric: -1 },
      { key: "custom_roles_rbac", ruleType: "boolean", valueBoolean: true },
      { key: "audit_log_access", ruleType: "boolean", valueBoolean: true },
      { key: "analytics_history_days", ruleType: "numeric", valueNumeric: 365 },
    ],
  },
];

export function SeedPlansButton({ existingSlugs }: { existingSlugs: string[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const toCreate = PLANS_TO_SEED.filter((p) => !existingSlugs.includes(p.slug));

  async function handleSeed() {
    setLoading(true);
    setResults([]);
    const log: string[] = [];

    for (const plan of toCreate) {
      try {
        const created = await createPlanAction(plan);
        log.push(`Created "${created.name}" (${created.id})`);
      } catch (err) {
        log.push(`Failed "${plan.name}": ${err instanceof Error ? err.message : "Unknown error"}`);
      }
    }

    setResults(log);
    setLoading(false);
    router.refresh();
  }

  if (toCreate.length === 0) {
    return (
      <div className="rounded-lg border bg-muted/40 p-4">
        <p className="text-sm font-medium text-green-600">All plans already exist. Nothing to seed.</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => router.push("/platform/plans")}>
          Go to plans
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm">
        Will create: <strong>{toCreate.map((p) => p.name).join(", ")}</strong>
      </p>
      <Button onClick={handleSeed} disabled={loading}>
        {loading ? "Seeding…" : `Seed ${toCreate.length} plan${toCreate.length > 1 ? "s" : ""}`}
      </Button>
      {results.length > 0 && (
        <div className="space-y-1 rounded-lg border p-4">
          {results.map((r, i) => (
            <p key={i} className="text-sm">
              {r}
            </p>
          ))}
          <Button variant="outline" size="sm" className="mt-3" onClick={() => router.push("/platform/plans")}>
            Go to plans
          </Button>
        </div>
      )}
    </div>
  );
}
