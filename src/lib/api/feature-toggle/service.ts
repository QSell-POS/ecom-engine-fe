import "server-only";
import { apiClient, apiList } from "@/lib/api/client";
import type { FeatureToggle, FeatureToggleMap } from "./types";
import { FEATURE_TOGGLES_TAG } from "./constants";

export async function getFeatureToggles() {
  const response = await apiList<FeatureToggle>("/admin/feature-toggles", {
    auth: "owner",
    tags: [FEATURE_TOGGLES_TAG],
    revalidate: 0,
  });
  return response.data;
}

export async function saveFeatureToggle(data: { featureKey: string; enabled: boolean; level?: string; configValue?: Record<string, unknown> }) {
  return apiClient<FeatureToggle>("/admin/feature-toggles", {
    method: "POST",
    body: { level: "organization", ...data },
    auth: "owner",
  });
}

/** Effective organization-level toggles for the current admin's shell (any admin may read). */
export async function getEffectiveFeatureToggles() {
  return apiClient<FeatureToggleMap>("/admin/feature-toggles/effective", {
    auth: "owner",
    tags: [FEATURE_TOGGLES_TAG],
    revalidate: 0,
  });
}
