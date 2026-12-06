import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { listTenants } from "@/lib/api/subscription/service";
import { TenantsGrid } from "./TenantsGrid";

export default async function TenantsPage() {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  const tenants = await listTenants(token);

  return (
    <>
      <PageHeader
        title="Tenants"
        description="All tenants in the system with their plan and status."
        actions={
          <Button asChild className="gap-1.5">
            <Link href="/platform/tenants/assign">
              <Plus className="size-4" />
              Assign plan
            </Link>
          </Button>
        }
      />
      <TenantsGrid tenants={Array.isArray(tenants) ? tenants : []} />
    </>
  );
}
