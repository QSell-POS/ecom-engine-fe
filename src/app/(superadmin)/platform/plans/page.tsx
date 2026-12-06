import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { getAllPlans } from "@/lib/api/subscription/service";
import { PlansGrid } from "./PlansGrid";

export default async function PlansPage() {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  const plans = await getAllPlans(token);

  return (
    <>
      <PageHeader
        title="Subscription Plans"
        description="Create and manage plans, pricing, and entitlements."
        actions={
          <Button asChild className="gap-1.5">
            <Link href="/platform/plans/create">
              <Plus className="size-4" />
              New plan
            </Link>
          </Button>
        }
      />
      <PlansGrid plans={plans} />
    </>
  );
}
