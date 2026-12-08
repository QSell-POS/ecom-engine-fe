"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";
import type { TenantRow } from "@/lib/api/subscription/grid";
import { TenantsGrid } from "./TenantsGrid";
import { CreateTenantDialog } from "./CreateTenantDialog";

export function TenantsPageClient({ tenants, plans }: { tenants: TenantRow[]; plans: SubscriptionPlan[] }) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Tenants"
        description="All tenants in the system with their plan and status."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild className="gap-1.5">
              <Link href="/platform/tenants/assign">Assign plan</Link>
            </Button>
            <Button className="gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Create tenant
            </Button>
          </div>
        }
      />
      <TenantsGrid tenants={tenants} />
      <CreateTenantDialog open={createOpen} onOpenChange={setCreateOpen} plans={plans} />
    </>
  );
}
