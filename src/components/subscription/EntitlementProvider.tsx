"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ResolvedEntitlement, UsageMeter } from "@/lib/api/subscription/types";
import type { EntitlementKey } from "@/lib/api/subscription/constants";

type EntitlementContextValue = {
  entitlements: ResolvedEntitlement[];
  usage: UsageMeter[];
  planName: string | null;
};

const EntitlementContext = createContext<EntitlementContextValue>({
  entitlements: [],
  usage: [],
  planName: null,
});

export function EntitlementProvider({
  entitlements,
  usage,
  planName,
  children,
}: EntitlementContextValue & { children: ReactNode }) {
  return (
    <EntitlementContext.Provider value={{ entitlements, usage, planName }}>
      {children}
    </EntitlementContext.Provider>
  );
}

export function useEntitlements() {
  return useContext(EntitlementContext);
}

export function useEntitlement(key: EntitlementKey): ResolvedEntitlement | undefined {
  const { entitlements } = useContext(EntitlementContext);
  return entitlements.find((e) => e.key === key);
}

export function useUsageMeter(key: EntitlementKey): UsageMeter | undefined {
  const { usage } = useContext(EntitlementContext);
  return usage.find((m) => m.key === key);
}

/** Whether a boolean feature is enabled on the current plan. */
export function useFeatureEnabled(key: EntitlementKey): boolean {
  const ent = useEntitlement(key);
  if (!ent) return false;
  if (ent.ruleType === "boolean") return ent.valueBoolean === true;
  return true;
}

/** Whether a numeric entitlement has remaining capacity. */
export function useHasCapacity(key: EntitlementKey): boolean {
  const meter = useUsageMeter(key);
  if (!meter) return true;
  if (meter.unlimited) return true;
  return (meter.remaining ?? 0) > 0;
}

/** Renders children only when the boolean feature is enabled. */
export function FeatureGate({
  feature,
  children,
  fallback = null,
}: {
  feature: EntitlementKey;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const enabled = useFeatureEnabled(feature);
  return enabled ? children : fallback;
}

/** Renders children only when numeric capacity remains. Shows an upgrade prompt when blocked. */
export function CapacityGate({
  entitlement,
  children,
  fallback = null,
}: {
  entitlement: EntitlementKey;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const hasCapacity = useHasCapacity(entitlement);
  return hasCapacity ? children : fallback;
}
