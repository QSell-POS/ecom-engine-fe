import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { getPlan } from "@/lib/api/subscription/service";
import { PlanForm } from "../../PlanForm";

export default async function EditPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  const { id } = await params;
  const plan = await getPlan(id, token);

  return (
    <>
      <PageHeader
        title={`Edit ${plan.name}`}
        description="Update plan details, pricing, and entitlements."
        actions={
          <Button variant="outline" asChild>
            <Link href="/platform/plans">
              <ArrowLeft className="size-4" />
              Back to plans
            </Link>
          </Button>
        }
      />
      <PlanForm plan={plan} />
    </>
  );
}
