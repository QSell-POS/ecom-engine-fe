"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Archive, CreditCard, Pencil } from "lucide-react";
import { DataGrid, type ActionOutcome, type RowAction } from "@/components/data-grid";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { archivePlanAction } from "@/lib/api/subscription/action";
import { planColumns } from "@/lib/api/subscription/grid";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";
import { clientSource } from "@/lib/data-grid";
import { PlanDetail } from "./PlanDetail";

async function settle(promise: Promise<unknown>, message: string): Promise<ActionOutcome> {
  try {
    await promise;
    return { ok: true, message };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed" };
  }
}

export function PlansGrid({ plans }: { plans: SubscriptionPlan[] }) {
  const router = useRouter();
  const source = useMemo(() => clientSource(plans), [plans]);

  const rowActions: RowAction<SubscriptionPlan>[] = [
    {
      id: "edit",
      label: "Edit",
      icon: Pencil,
      run: (plan) => {
        router.push(`/platform/plans/${plan.id}/edit`);
      },
    },
    {
      id: "archive",
      label: "Archive",
      icon: Archive,
      tone: "destructive",
      hidden: (plan) => plan.status === "archived" || plan.isDefault,
      confirm: (plan) => ({
        title: `Archive ${plan.name}?`,
        description: "Archived plans can't be assigned to new tenants.",
        confirmLabel: "Archive",
      }),
      optimistic: () => ({ status: "archived" as const }),
      run: (plan) => settle(archivePlanAction(plan.id), `${plan.name} archived`),
    },
  ];

  return (
    <DataGrid<SubscriptionPlan>
      id="platform-plans"
      noun={["plan", "plans"]}
      columns={planColumns}
      source={source}
      getRowId={(p) => p.id}
      workspace={{
        icon: CreditCard,
        render: (plan) => <PlanDetail plan={plan} />,
      }}
      rowActions={rowActions}
      onMutated={() => router.refresh()}
      cells={{
        name: (p) => (
          <span className="font-medium">
            {p.name}
            {p.isDefault && <span className="ml-1.5 text-yellow-500">★</span>}
          </span>
        ),
      }}
      emptyState={
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CreditCard />
            </EmptyMedia>
            <EmptyTitle>No plans yet</EmptyTitle>
            <EmptyDescription>Create your first subscription plan to get started.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/platform/plans/create">New plan</Link>
            </Button>
          </EmptyContent>
        </Empty>
      }
    />
  );
}
