"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Ban, CheckCircle, Trash2, Users } from "lucide-react";
import { DataGrid, type ActionOutcome, type RowAction } from "@/components/data-grid";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { tenantColumns, type TenantRow } from "@/lib/api/subscription/grid";
import { clientSource } from "@/lib/data-grid";
import { deleteTenantAction, updateTenantStatusAction } from "@/lib/api/subscription/action";
import { TenantDetail } from "./TenantDetail";

async function settle(promise: Promise<unknown>, message: string): Promise<ActionOutcome> {
  try {
    await promise;
    return { ok: true, message };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed" };
  }
}

export function TenantsGrid({ tenants }: { tenants: TenantRow[] }) {
  const router = useRouter();
  const source = useMemo(() => clientSource(tenants), [tenants]);

  const rowActions: RowAction<TenantRow>[] = [
    {
      id: "deactivate",
      label: "Deactivate",
      icon: Ban,
      tone: "destructive",
      hidden: (t) => !t.isActive,
      confirm: (t) => ({
        title: `Deactivate ${t.name}?`,
        description: "All users under this tenant will immediately lose access. You can reactivate later.",
        confirmLabel: "Deactivate",
      }),
      optimistic: () => ({ isActive: false }),
      run: (t) => settle(updateTenantStatusAction(t.id, false), `${t.name} deactivated`),
    },
    {
      id: "activate",
      label: "Activate",
      icon: CheckCircle,
      hidden: (t) => t.isActive,
      confirm: (t) => ({
        title: `Activate ${t.name}?`,
        description: "Users under this tenant will regain access.",
        confirmLabel: "Activate",
      }),
      optimistic: () => ({ isActive: true }),
      run: (t) => settle(updateTenantStatusAction(t.id, true), `${t.name} activated`),
    },
    {
      id: "delete",
      label: "Delete",
      icon: Trash2,
      tone: "destructive",
      confirm: (t) => ({
        title: `Delete ${t.name}?`,
        description: "This will permanently remove the tenant. All users will lose access and this action cannot be undone.",
        confirmLabel: "Delete tenant",
      }),
      run: (t) => settle(deleteTenantAction(t.id), `${t.name} deleted`),
    },
  ];

  return (
    <DataGrid<TenantRow>
      id="platform-tenants"
      noun={["tenant", "tenants"]}
      columns={tenantColumns}
      source={source}
      getRowId={(t) => t.id}
      workspace={{
        icon: Users,
        render: (tenant) => <TenantDetail tenant={tenant} onMutated={() => router.refresh()} />,
      }}
      rowActions={rowActions}
      onMutated={() => router.refresh()}
      cells={{
        name: (t) => <span className="font-medium">{t.name}</span>,
      }}
      emptyState={
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users />
            </EmptyMedia>
            <EmptyTitle>No tenants yet</EmptyTitle>
            <EmptyDescription>Tenants will appear here once they sign up.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      }
    />
  );
}
