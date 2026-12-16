import "server-only";
import { apiClient } from "@/lib/api/client";
import type { ActivatedApp, AppId, MarketplaceApp } from "./types";
import { LAUNCHER_TAG, MARKETPLACE_TAG } from "./constants";

export async function getActivatedApps() {
  return apiClient<ActivatedApp[]>("/admin/apps", {
    auth: "owner",
    tags: [LAUNCHER_TAG],
    revalidate: 0,
  });
}

export async function getMarketplaceApps() {
  return apiClient<MarketplaceApp[]>("/admin/marketplace", {
    auth: "owner",
    tags: [MARKETPLACE_TAG, LAUNCHER_TAG],
    revalidate: 0,
  });
}

export async function activateApp(appId: AppId) {
  return apiClient<ActivatedApp>(`/admin/apps/${appId}/activate`, {
    method: "POST",
    auth: "owner",
  });
}

export async function deactivateApp(appId: AppId) {
  return apiClient<null>(`/admin/apps/${appId}/deactivate`, {
    method: "POST",
    auth: "owner",
  });
}
