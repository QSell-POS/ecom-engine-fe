"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleSlash, Pencil, Trash2, TicketPercent } from "lucide-react";
import { DataGrid, DetailFields, DetailSection, type ActionOutcome, type BulkAction, type RowAction } from "@/components/data-grid";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { StatusLabel } from "@/components/common/StatusLabel";
import { deleteDiscountAction, updateDiscountAction } from "@/lib/api/discount/action";
import { discountColumns, discountStates } from "@/lib/api/discount/grid";
import { DISCOUNT_SCOPE_LABELS, DISCOUNT_TYPE_LABELS, discountState, type Discount } from "@/lib/api/discount/types";
import { clientSource } from "@/lib/data-grid";
import { formatMoney } from "@/lib/constants/money";
import { Badge } from "@/components/ui/badge";
import { CreateDiscountButton, DiscountFormDialog, type DiscountTargetLists } from "./DiscountFormDialog";

type SafeResult = { data?: unknown; serverError?: string } | undefined;

async function settle(results: Promise<SafeResult>[], message: string): Promise<ActionOutcome> {
  const settled = await Promise.all(results);
  const failed = settled.filter((result) => !result?.data);
  if (failed.length === 0) return { ok: true, message };
  return { ok: false, error: failed[0]?.serverError ?? `${failed.length} of ${settled.length} failed. Please try again.` };
}

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const on = (value?: string | null) => (value ? date.format(new Date(value)) : null);

function TargetNames({ discount, lists }: { discount: Discount; lists: DiscountTargetLists }) {
  const targets = discount.targets ?? [];
  if (targets.length === 0) return null;

  const pool =
    discount.scope === "specific_products" ? lists.products
    : discount.scope === "specific_categories" ? lists.categories
    : lists.brands;

  const names = targets
    .map((t) => pool.find((p) => p.id === t.targetId)?.name ?? t.targetId.slice(0, 8))
    .sort();

  return (
    <div className="flex flex-wrap gap-1 pt-0.5">
      {names.map((name) => (
        <Badge key={name} variant="secondary" className="text-xs font-normal">
          {name}
        </Badge>
      ))}
    </div>
  );
}

function DiscountDetail({ discount, lists }: { discount: Discount; lists: DiscountTargetLists }) {
  const state = discountStates[discountState(discount)];
  const hasTargets = discount.scope !== "all_products" && (discount.targets?.length ?? 0) > 0;

  return (
    <div className="max-w-2xl space-y-10">
      <DetailSection title="Offer">
        <DetailFields
          items={[
            ["Code", <span key="code" className="font-mono">{discount.code}</span>],
            ["Type", DISCOUNT_TYPE_LABELS[discount.type] ?? discount.type],
            ["Amount", discount.type === "percentage" ? `${discount.discountValue}%` : formatMoney(discount.discountValue)],
            ["Status", <StatusLabel key="state" tone={state.tone}>{state.label}</StatusLabel>],
            ["Offer", discount.name],
            ["Note", discount.description],
          ]}
        />
      </DetailSection>
      <DetailSection title="Conditions">
        <DetailFields
          items={[
            ["Applies to", DISCOUNT_SCOPE_LABELS[discount.scope ?? "all_products"] ?? "All products"],
            ...(hasTargets
              ? [["Targets", <TargetNames key="targets" discount={discount} lists={lists} />] as [string, React.ReactNode]]
              : []),
            ["Total uses", discount.maxTotalUses ? `${discount.timesUsed ?? 0} of ${discount.maxTotalUses}` : `${discount.timesUsed ?? 0} (unlimited)`],
            ["Per customer", discount.maxUsesPerCustomer ?? null],
            ["Starts", on(discount.startsAt)],
            ["Ends", on(discount.endsAt)],
          ]}
        />
      </DetailSection>
    </div>
  );
}

export function DiscountsGrid({ discounts, lists }: { discounts: Discount[]; lists: DiscountTargetLists }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Discount | null>(null);
  const source = useMemo(() => clientSource(discounts), [discounts]);

  const setActive = (discount: Discount, isActive: boolean) => updateDiscountAction({ id: discount.id, isActive });

  const rowActions: RowAction<Discount>[] = [
    { id: "edit", permission: "discounts:manage", label: "Edit", icon: Pencil, swipe: "leading", run: (discount) => setEditing(discount) },
    {
      id: "disable", permission: "discounts:manage",
      label: "Disable",
      icon: CircleSlash,
      hidden: (discount) => discount.isActive === false,
      optimistic: () => ({ isActive: false }),
      run: (discount) => settle([setActive(discount, false)], `${discount.code} disabled`),
    },
    {
      id: "enable", permission: "discounts:manage",
      label: "Enable",
      icon: CircleCheck,
      hidden: (discount) => discount.isActive !== false,
      optimistic: () => ({ isActive: true }),
      run: (discount) => settle([setActive(discount, true)], `${discount.code} enabled`),
    },
    {
      id: "delete", permission: "discounts:manage",
      label: "Delete",
      icon: Trash2,
      tone: "destructive",
      confirm: (discount) => ({ title: "Delete discount", description: `Delete "${discount.code}"? This cannot be undone.` }),
      optimistic: "remove",
      run: async (discount) => {
        const result = await deleteDiscountAction({ id: discount.id });
        if (!result?.data) return { ok: false, error: result?.serverError ?? "Delete failed" };
        return { ok: true, message: `${discount.code} deleted` };
      },
    },
  ];

  const bulkActions: BulkAction<Discount>[] = [
    { id: "enable", permission: "discounts:manage", label: "Enable", icon: CircleCheck, optimistic: () => ({ isActive: true }), run: ({ rows }) => settle(rows.map((d) => setActive(d, true)), `${rows.length} codes enabled`) },
    { id: "disable", permission: "discounts:manage", label: "Disable", icon: CircleSlash, optimistic: () => ({ isActive: false }), run: ({ rows }) => settle(rows.map((d) => setActive(d, false)), `${rows.length} codes disabled`) },
  ];

  return (
    <>
      <DataGrid<Discount>
        id="discounts"
        noun={["discount", "discounts"]}
        columns={discountColumns}
        source={source}
        getRowId={(discount) => discount.id}
        workspace={{ icon: TicketPercent, render: (discount) => <DiscountDetail discount={discount} lists={lists} /> }}
        rowActions={rowActions}
        bulkActions={bulkActions}
        onMutated={() => router.refresh()}
        cells={{
          code: (discount) => <span className="font-mono font-medium">{discount.code}</span>,
          state: (discount) => {
            const state = discountStates[discountState(discount)];
            return <StatusLabel tone={state.tone}>{state.label}</StatusLabel>;
          },
        }}
        emptyState={
          <Empty className="border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <TicketPercent />
              </EmptyMedia>
              <EmptyTitle>No discount codes</EmptyTitle>
              <EmptyDescription>Create a code to run a sale, reward loyal shoppers or win back carts.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <CreateDiscountButton lists={lists} />
            </EmptyContent>
          </Empty>
        }
      />
      {editing && (
        <DiscountFormDialog
          key={editing.id}
          discount={editing}
          open
          lists={lists}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        />
      )}
    </>
  );
}
