"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { DataGrid } from "@/components/data-grid";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { tenantColumns, type TenantRow } from "@/lib/api/subscription/grid";
import { clientSource } from "@/lib/data-grid";
import { TenantDetail } from "./TenantDetail";

export function TenantsGrid({ tenants }: { tenants: TenantRow[] }) {
  const router = useRouter();
  const source = useMemo(() => clientSource(tenants), [tenants]);

  return (
    <DataGrid<TenantRow>
      id="platform-tenants"
      noun={["tenant", "tenants"]}
      columns={tenantColumns}
      source={source}
      getRowId={(t) => t.id}
      workspace={{
        icon: Users,
        render: (tenant) => <TenantDetail tenant={tenant} />,
      }}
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
