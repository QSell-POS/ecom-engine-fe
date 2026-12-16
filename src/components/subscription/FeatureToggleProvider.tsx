"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { FeatureToggleKey, FeatureToggleMap } from "@/lib/api/feature-toggle/types";

const FeatureToggleContext = createContext<FeatureToggleMap>({} as FeatureToggleMap);

/**
 * Organization-level opt-in feature toggles (Vision §14). Filled once per admin shell from
 * `/admin/feature-toggles/effective`; the API enforces the same toggles on writes.
 */
export function FeatureToggleProvider({
  toggles,
  children,
}: {
  toggles: Partial<FeatureToggleMap>;
  children: ReactNode;
}) {
  return (
    <FeatureToggleContext.Provider value={toggles as FeatureToggleMap}>
      {children}
    </FeatureToggleContext.Provider>
  );
}

export function useOrgFeatureEnabled(key: FeatureToggleKey): boolean {
  return useContext(FeatureToggleContext)[key] === true;
}
