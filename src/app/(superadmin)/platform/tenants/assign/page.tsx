import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { getAllPlans, listTenants } from "@/lib/api/subscription/service";
import { AssignPlanForm } from "./AssignPlanForm";

export default async function AssignPlanPage() {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  const [plans, tenants] = await Promise.all([getAllPlans(token), listTenants(token)]);

  return (
    <>
      <PageHeader
        title="Assign Plan"
        description="Assign a subscription plan to a tenant."
        actions={
          <Button variant="outline" asChild>
            <Link href="/platform/tenants">
              <ArrowLeft className="size-4" />
              Back to tenants
            </Link>
          </Button>
        }
      />
      <AssignPlanForm plans={plans} tenants={tenants} />
    </>
  );
}
