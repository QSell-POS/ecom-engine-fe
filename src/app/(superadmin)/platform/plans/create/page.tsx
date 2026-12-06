import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { PlanForm } from "../PlanForm";

export default async function CreatePlanPage() {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  return (
    <>
      <PageHeader
        title="Create Plan"
        description="Set up a new subscription plan with pricing and entitlements."
        actions={
          <Button variant="outline" asChild>
            <Link href="/platform/plans">
              <ArrowLeft className="size-4" />
              Back to plans
            </Link>
          </Button>
        }
      />
      <PlanForm />
    </>
  );
}
