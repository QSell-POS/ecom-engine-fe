"use client";

import { useOrgFeatureEnabled } from "@/components/subscription/FeatureToggleProvider";
import { useCan } from "@/components/auth/PermissionsProvider";
import type { FeatureToggleKey } from "@/lib/api/feature-toggle/types";
import type { Permission } from "@/lib/api/rbac/permissions";

/**
 * Whether an opt-in organization feature is visible to this admin.
 * Per Vision §12.2/§14: the organization toggle must be on, and when a permission is supplied
 * the admin must hold it too. An off toggle hides the feature (never renders it greyed out).
 */
export function useFeatureToggle(feature: FeatureToggleKey, permission?: Permission | "owner"): boolean {
  const enabled = useOrgFeatureEnabled(feature);
  const allowed = useCan(permission ?? ("owner" as const));
  if (!permission) return enabled;
  return enabled && allowed;
}
