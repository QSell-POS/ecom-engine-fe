import "server-only";
import { apiClient } from "@/lib/api/client";
import type { CreatePaymentConfigPayload, StorePaymentConfigView, UpdatePaymentConfigPayload } from "./types";
import { PAYMENT_SETTINGS_TAG } from "./constants";

export async function getPaymentSettings() {
  return apiClient<StorePaymentConfigView[]>("/admin/payment-settings", {
    auth: "owner",
    tags: [PAYMENT_SETTINGS_TAG],
    revalidate: 30,
  });
}

export async function getPaymentSetting(id: string) {
  return apiClient<StorePaymentConfigView>(`/admin/payment-settings/${id}`, {
    auth: "owner",
    tags: [PAYMENT_SETTINGS_TAG],
  });
}

export async function createPaymentSetting(data: CreatePaymentConfigPayload) {
  return apiClient<StorePaymentConfigView>("/admin/payment-settings", {
    method: "POST",
    body: data,
    auth: "owner",
  });
}

export async function updatePaymentSetting(id: string, data: UpdatePaymentConfigPayload) {
  return apiClient<StorePaymentConfigView>(`/admin/payment-settings/${id}`, {
    method: "PATCH",
    body: data,
    auth: "owner",
  });
}

export async function deletePaymentSetting(id: string) {
  return apiClient<null>(`/admin/payment-settings/${id}`, {
    method: "DELETE",
    auth: "owner",
  });
}
