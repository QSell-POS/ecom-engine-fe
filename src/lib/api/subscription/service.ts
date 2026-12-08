import "server-only";
import { apiClient } from "@/lib/api/client";
import type {
  AssignPlanPayload,
  CreatePlanPayload,
  CreateTenantPayload,
  ResolvedEntitlement,
  SubscriptionPlan,
  TenantSubscription,
  UpdatePlanPayload,
  UsageMeter,
} from "./types";
import { ENTITLEMENTS_TAG, PLANS_TAG, SUBSCRIPTION_TAG, TENANTS_TAG, USAGE_TAG } from "./constants";

// ===================== Public (no auth) =====================

export async function getPublicPlans() {
  return apiClient<SubscriptionPlan[]>("/plans", { auth: "public", tags: [PLANS_TAG], revalidate: 300 });
}

// ===================== Tenant-facing (owner auth) =====================

export async function getMySubscription() {
  return apiClient<TenantSubscription | null>("/admin/subscription", { auth: "owner", tags: [SUBSCRIPTION_TAG] });
}

export async function getMyEntitlements() {
  return apiClient<ResolvedEntitlement[]>("/admin/subscription/entitlements", { auth: "owner", tags: [ENTITLEMENTS_TAG] });
}

export async function getMyUsage() {
  return apiClient<UsageMeter[]>("/admin/subscription/usage", { auth: "owner", tags: [USAGE_TAG] });
}

// ===================== Superadmin (platform auth) =====================
// These use a separate token stored in a platform admin cookie.
// For now they accept an explicit token parameter.

export async function getAllPlans(token: string) {
  return apiClient<SubscriptionPlan[]>("/platform/plans", { auth: "public", token, tags: [PLANS_TAG] });
}

export async function getPlan(id: string, token: string) {
  return apiClient<SubscriptionPlan>(`/platform/plans/${id}`, { auth: "public", token });
}

export async function createPlan(data: CreatePlanPayload, token: string) {
  return apiClient<SubscriptionPlan>("/platform/plans", { method: "POST", body: data, auth: "public", token });
}

export async function updatePlan(id: string, data: UpdatePlanPayload, token: string) {
  return apiClient<SubscriptionPlan>(`/platform/plans/${id}`, { method: "PUT", body: data, auth: "public", token });
}

export async function archivePlan(id: string, token: string) {
  return apiClient<SubscriptionPlan>(`/platform/plans/${id}/archive`, { method: "PATCH", auth: "public", token });
}

export async function assignPlanToTenant(data: AssignPlanPayload, token: string) {
  return apiClient<TenantSubscription>("/platform/plans/assign", { method: "POST", body: data, auth: "public", token });
}

export async function listTenants(token: string, params?: { page?: number; limit?: number; search?: string }) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.search) qs.set("search", params.search);
  const query = qs.toString() ? `?${qs}` : "?limit=50";
  return apiClient<import("@/lib/api/subscription/grid").TenantRow[]>(`/platform/plans/tenants/list${query}`, {
    auth: "public",
    token,
    tags: [TENANTS_TAG],
  });
}

export async function createTenant(data: CreateTenantPayload, token: string) {
  return apiClient<import("@/lib/api/subscription/grid").TenantRow>("/platform/tenants", {
    method: "POST",
    body: data,
    auth: "public",
    token,
  });
}

export async function updateTenantStatus(id: string, isActive: boolean, token: string) {
  return apiClient<import("@/lib/api/subscription/grid").TenantRow>(`/platform/tenants/${id}/status`, {
    method: "PATCH",
    body: { isActive },
    auth: "public",
    token,
  });
}

export async function deleteTenant(id: string, token: string) {
  return apiClient<{ id: string; status: string; deletedAt: string }>(`/platform/tenants/${id}`, {
    method: "DELETE",
    auth: "public",
    token,
  });
}
