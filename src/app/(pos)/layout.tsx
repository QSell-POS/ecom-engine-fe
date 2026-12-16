import React from "react";
import { PermissionsProvider } from "@/components/auth/PermissionsProvider";
import { FeatureToggleProvider } from "@/components/subscription/FeatureToggleProvider";
import { getMe } from "@/lib/api/rbac/service";
import { getTenantSummary } from "@/lib/api/session";
import { getEffectiveFeatureToggles } from "@/lib/api/feature-toggle/service";
import { PosSidebar } from "@/components/pos/PosSidebar";
import { PosGlobalProviders } from "@/components/pos/PosGlobalProviders";

export default async function PosLayout({ children }: { children: React.ReactNode }) {
  const [tenant, me, featureToggles] = await Promise.all([
    getTenantSummary(),
    getMe(),
    getEffectiveFeatureToggles().catch(() => ({})),
  ]);

  return (
    <PermissionsProvider me={me}>
      <FeatureToggleProvider toggles={featureToggles ?? {}}>
        <div className="flex h-dvh min-h-0 overflow-clip">
          <PosSidebar tenant={tenant ?? { name: "POS" }} />
          <main className="flex-1 min-w-0 overflow-auto">{children}</main>
        </div>
        <PosGlobalProviders />
      </FeatureToggleProvider>
    </PermissionsProvider>
  );
}
