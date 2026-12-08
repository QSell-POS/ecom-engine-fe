"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import { updateTag } from "next/cache";
import type { AssignPlanPayload, CreatePlanPayload, CreateTenantPayload, SubscriptionPlan, TenantSubscription, UpdatePlanPayload } from "./types";
import { PLANS_TAG, TENANTS_TAG } from "./constants";

const PLATFORM_TOKEN_COOKIE = "ee_platform_token";

export async function getPlatformToken(): Promise<string | undefined> {
  return (await cookies()).get(PLATFORM_TOKEN_COOKIE)?.value;
}

export async function platformLogin(email: string, password: string) {
  const result = await apiClient<{ admin: { id: string; name: string; email: string }; accessToken: string }>(
    "/platform/login",
    { method: "POST", body: { email, password }, auth: "public" },
  );
  (await cookies()).set(PLATFORM_TOKEN_COOKIE, result.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return result.admin;
}

export async function platformLogout() {
  (await cookies()).delete(PLATFORM_TOKEN_COOKIE);
  redirect("/platform/login");
}

async function requirePlatformToken(): Promise<string> {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");
  return token;
}

export async function createPlanAction(data: CreatePlanPayload) {
  const token = await requirePlatformToken();
  const plan = await apiClient<SubscriptionPlan>("/platform/plans", {
    method: "POST",
    body: data,
    auth: "public",
    token,
  });
  updateTag(PLANS_TAG);
  return plan;
}

export async function updatePlanAction(id: string, data: UpdatePlanPayload) {
  const token = await requirePlatformToken();
  const plan = await apiClient<SubscriptionPlan>(`/platform/plans/${id}`, {
    method: "PUT",
    body: data,
    auth: "public",
    token,
  });
  updateTag(PLANS_TAG);
  return plan;
}

export async function archivePlanAction(id: string) {
  const token = await requirePlatformToken();
  const plan = await apiClient<SubscriptionPlan>(`/platform/plans/${id}/archive`, {
    method: "PATCH",
    auth: "public",
    token,
  });
  updateTag(PLANS_TAG);
  return plan;
}

export async function assignPlanAction(data: AssignPlanPayload) {
  const token = await requirePlatformToken();
  const sub = await apiClient<TenantSubscription>("/platform/plans/assign", {
    method: "POST",
    body: data,
    auth: "public",
    token,
  });
  updateTag(PLANS_TAG);
  return sub;
}

// ===================== Platform tenant lifecycle =====================

export async function createTenantAction(data: CreateTenantPayload) {
  const token = await requirePlatformToken();
  const tenant = await apiClient<unknown>("/platform/tenants", {
    method: "POST",
    body: data,
    auth: "public",
    token,
  });
  updateTag(TENANTS_TAG);
  return tenant;
}

export async function updateTenantStatusAction(id: string, isActive: boolean) {
  const token = await requirePlatformToken();
  const tenant = await apiClient<unknown>(`/platform/tenants/${id}/status`, {
    method: "PATCH",
    body: { isActive },
    auth: "public",
    token,
  });
  updateTag(TENANTS_TAG);
  return tenant;
}

export async function deleteTenantAction(id: string) {
  const token = await requirePlatformToken();
  const result = await apiClient<unknown>(`/platform/tenants/${id}`, {
    method: "DELETE",
    auth: "public",
    token,
  });
  updateTag(TENANTS_TAG);
  return result;
}
