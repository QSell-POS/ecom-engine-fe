import React from "react";
import { PermissionsProvider } from "@/components/auth/PermissionsProvider";
import { getMe } from "@/lib/api/rbac/service";
import { getTenantSummary } from "@/lib/api/session";
import { PosSidebar } from "@/components/pos/PosSidebar";

export default async function PosLayout({ children }: { children: React.ReactNode }) {
  const [tenant, me] = await Promise.all([getTenantSummary(), getMe()]);

  return (
    <PermissionsProvider me={me}>
      <div className="flex h-dvh min-h-0 overflow-clip">
        <PosSidebar tenant={tenant ?? { name: "POS" }} />
        <main className="flex-1 min-w-0 overflow-auto">{children}</main>
      </div>
    </PermissionsProvider>
  );
}
