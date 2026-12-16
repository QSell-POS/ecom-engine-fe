import { defineColumns } from "@/lib/data-grid";
import type { SubscriptionPlan } from "./types";
import { APP_META, type AppId } from "@/lib/api/launcher/types";

function appLabel(app: string | null) {
  if (!app) return "All apps";
  return APP_META[app as AppId]?.name ?? app;
}

export const planStatuses = {
  active: { label: "Active", tone: "success" as const },
  draft: { label: "Draft", tone: "neutral" as const },
  archived: { label: "Archived", tone: "neutral" as const },
};

function formatPrice(amount: string, currency: string) {
  const num = parseFloat(amount);
  if (num === 0) return "Free";
  const symbols: Record<string, string> = { NPR: "Rs.", INR: "₹", USD: "$" };
  return `${symbols[currency] ?? currency} ${num.toLocaleString()}`;
}

export const planColumns = defineColumns<SubscriptionPlan>([
  {
    id: "name",
    header: "Name",
    accessor: "name",
    width: 200,
    minWidth: 140,
    hideable: false,
    defaultPin: "left",
    mobile: { role: "title" },
  },
  {
    id: "slug",
    header: "Slug",
    accessor: "slug",
    width: 140,
    mobile: { role: "subtitle" },
  },
  {
    id: "app",
    header: "App",
    accessor: (p) => appLabel(p.app),
    width: 120,
    filter: { type: "multiselect" },
  },
  {
    id: "status",
    header: "Status",
    accessor: "status",
    type: "status",
    statuses: planStatuses,
    filter: { type: "multiselect" },
    width: 110,
    mobile: { role: "status" },
  },
  {
    id: "price",
    header: "Price",
    accessor: (p) => {
      const active = p.prices.filter((pr) => pr.interval === "monthly");
      if (!active.length) return "Free";
      return active.map((pr) => formatPrice(pr.amount, pr.currency)).join(", ");
    },
    width: 160,
    searchable: false,
    mobile: { role: "trailing" },
  },
  {
    id: "entitlements",
    header: "Entitlements",
    accessor: (p) => p.entitlements.length,
    type: "number",
    format: (v) => (v ? `${v} rules` : "None"),
    searchable: false,
    width: 120,
  },
  {
    id: "default",
    header: "Default",
    accessor: "isDefault",
    type: "boolean",
    filter: { type: "boolean", trueLabel: "Default", falseLabel: "Not default" },
    width: 100,
  },
  {
    id: "updatedAt",
    header: "Updated",
    accessor: "updatedAt",
    type: "date",
    width: 130,
  },
]);

// ---- Tenants (with subscription info) ----

export type TenantRow = {
  id: string;
  name: string;
  email: string;
  subdomain: string | null;
  schemaName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  subscription: {
    id: string;
    status: string;
    planId: string;
    planName: string | null;
  } | null;
};

const tenantActiveStatuses = {
  active: { label: "Active", tone: "success" as const },
  inactive: { label: "Inactive", tone: "neutral" as const },
};

const subscriptionStatuses = {
  active: { label: "Active", tone: "success" as const },
  trialing: { label: "Trialing", tone: "info" as const },
  past_due: { label: "Past due", tone: "danger" as const },
  canceled: { label: "Canceled", tone: "neutral" as const },
  expired: { label: "Expired", tone: "neutral" as const },
  none: { label: "No plan", tone: "neutral" as const },
};

export const tenantColumns = defineColumns<TenantRow>([
  {
    id: "name",
    header: "Name",
    accessor: "name",
    width: 200,
    minWidth: 160,
    hideable: false,
    defaultPin: "left",
    mobile: { role: "title" },
  },
  {
    id: "email",
    header: "Email",
    accessor: "email",
    width: 240,
    mobile: { role: "subtitle" },
  },
  {
    id: "subdomain",
    header: "Subdomain",
    accessor: (t) => t.subdomain ?? "",
    width: 160,
  },
  {
    id: "plan",
    header: "Plan",
    accessor: (t) => t.subscription?.planName ?? "—",
    width: 130,
    mobile: { role: "trailing" },
  },
  {
    id: "subStatus",
    header: "Subscription",
    accessor: (t) => t.subscription?.status ?? "none",
    type: "status",
    statuses: subscriptionStatuses,
    filter: { type: "multiselect" },
    width: 130,
    mobile: { role: "status" },
  },
  {
    id: "status",
    header: "Status",
    accessor: (t) => (t.isActive ? "active" : "inactive"),
    type: "status",
    statuses: tenantActiveStatuses,
    filter: { type: "multiselect" },
    width: 110,
  },
  {
    id: "createdAt",
    header: "Created",
    accessor: "createdAt",
    type: "date",
    width: 130,
    mobile: { role: "meta", label: "Created" },
  },
]);
