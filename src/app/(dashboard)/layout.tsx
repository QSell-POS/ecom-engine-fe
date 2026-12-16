import React from "react";
import { AdminNavbar } from "@/components/common/AdminNavbar";
import { AdminSidebar } from "@/components/common/AdminSidebar";
import { AppScrollArea } from "@/components/common/AppScrollArea";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { PermissionsProvider } from "@/components/auth/PermissionsProvider";
import { EntitlementProvider } from "@/components/subscription/EntitlementProvider";
import { FeatureToggleProvider } from "@/components/subscription/FeatureToggleProvider";
import { getMe } from "@/lib/api/rbac/service";
import { getTenantSummary } from "@/lib/api/session";
import { getMyEntitlements, getMySubscription, getMyUsage } from "@/lib/api/subscription/service";
import { getEffectiveFeatureToggles } from "@/lib/api/feature-toggle/service";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // The store comes from the cookie. /admin/me is the one call the shell makes: it decides which
  // nav items and actions this admin sees. Pages call getMe() too; React's cache() makes it one request.
  const [tenant, me, subscription, entitlements, usage, featureToggles] = await Promise.all([
    getTenantSummary(),
    getMe(),
    getMySubscription().catch(() => null),
    getMyEntitlements().catch(() => []),
    getMyUsage().catch(() => []),
    getEffectiveFeatureToggles().catch(() => ({})),
  ]);

  return (
    <PermissionsProvider me={me}>
      <FeatureToggleProvider toggles={featureToggles ?? {}}>
      <EntitlementProvider
        entitlements={entitlements ?? []}
        usage={usage ?? []}
        planName={subscription?.plan?.name ?? (entitlements && entitlements.length > 0 ? "Free" : null)}
      >
        {/* Fixed-height shell: the window never scrolls, AppScrollArea does.
            overflow-clip, not hidden: hidden boxes can still be scrolled by
            scrollIntoView/focus, which would push the navbar out of view. */}
        <SidebarProvider className="h-dvh min-h-0 overflow-clip">
          <AdminSidebar tenant={tenant} />
          <SidebarInset className="min-h-0 min-w-0 overflow-clip">
            <AdminNavbar />
            <AppScrollArea>
              {/* A master–detail workspace ([data-workspace]) takes the whole area edge to edge. */}
              <div className="group/page mx-auto w-full max-w-7xl px-6 pt-8 pb-16 has-data-workspace:max-w-none has-data-workspace:p-0">
                {children}
              </div>
            </AppScrollArea>
          </SidebarInset>
        </SidebarProvider>
      </EntitlementProvider>
      </FeatureToggleProvider>
    </PermissionsProvider>
  );
}
