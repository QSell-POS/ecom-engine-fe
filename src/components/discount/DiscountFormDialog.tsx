"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { SelectField, SwitchField, TextField } from "@/components/common/FormFields";
import { ServerErrorAlert } from "@/components/subscription/ServerErrorAlert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { createDiscountAction, updateDiscountAction } from "@/lib/api/discount/action";
import { DISCOUNT_SCOPE_LABELS, DISCOUNT_TYPE_LABELS, type Discount, type DiscountScope } from "@/lib/api/discount/types";
import { CreateDiscountSchema } from "@/lib/api/discount/validation";
import type { Product } from "@/lib/api/product/types";
import type { Category } from "@/lib/api/category/types";
import type { Brand } from "@/lib/api/brand/types";
import { CapacityGate } from "@/components/subscription/EntitlementProvider";
import { UpgradePrompt } from "@/components/subscription/UpgradePrompt";
import { ENTITLEMENT_KEYS } from "@/lib/api/subscription/constants";

type FormInput = z.input<typeof CreateDiscountSchema>;
type FormOutput = z.output<typeof CreateDiscountSchema>;

export type DiscountTargetLists = {
  products: Pick<Product, "id" | "name">[];
  categories: Pick<Category, "id" | "name">[];
  brands: Pick<Brand, "id" | "name">[];
};

const TYPE_OPTIONS = Object.entries(DISCOUNT_TYPE_LABELS).map(([value, label]) => ({ value, label }));
const SCOPE_OPTIONS = Object.entries(DISCOUNT_SCOPE_LABELS).map(([value, label]) => ({ value, label }));

const toDateInput = (value?: string | null) => (value ? value.slice(0, 10) : "");

function TargetPicker({
  scope,
  lists,
  value,
  onChange,
  error,
}: {
  scope: DiscountScope;
  lists: DiscountTargetLists;
  value: string[];
  onChange: (ids: string[]) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");

  const allItems =
    scope === "specific_products"
      ? lists.products
      : scope === "specific_categories"
        ? lists.categories
        : lists.brands;

  const noun =
    scope === "specific_products"
      ? "products"
      : scope === "specific_categories"
        ? "categories"
        : "brands";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? allItems.filter((i) => i.name.toLowerCase().includes(q)) : allItems;
  }, [allItems, query]);

  const selectedSet = new Set(value);

  const toggle = (id: string) => {
    onChange(selectedSet.has(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  const selectAllFiltered = () => {
    const extra = filtered.map((i) => i.id).filter((id) => !selectedSet.has(id));
    onChange([...value, ...extra]);
  };

  const clearAllFiltered = () => {
    const filteredIds = new Set(filtered.map((i) => i.id));
    onChange(value.filter((id) => !filteredIds.has(id)));
  };

  const filteredSelectedCount = filtered.filter((i) => selectedSet.has(i.id)).length;
  const allFilteredSelected = filtered.length > 0 && filteredSelectedCount === filtered.length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label className="capitalize">{noun}</Label>
        {value.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {value.length} selected
          </span>
        )}
      </div>

      {allItems.length === 0 ? (
        <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
          No {noun} found.
        </p>
      ) : (
        <div className="rounded-md border">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${noun}…`}
              className="rounded-b-none border-0 border-b pl-8.5 text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Select / clear all row */}
          <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-1.5">
            <span className="text-xs text-muted-foreground">
              {filtered.length === allItems.length
                ? `${allItems.length} ${noun}`
                : `${filtered.length} of ${allItems.length} ${noun}`}
            </span>
            <div className="flex gap-2">
              {!allFilteredSelected && filtered.length > 0 && (
                <button
                  type="button"
                  onClick={selectAllFiltered}
                  className="text-xs text-primary hover:underline"
                >
                  Select all
                </button>
              )}
              {filteredSelectedCount > 0 && (
                <>
                  {!allFilteredSelected && <Separator orientation="vertical" className="h-3.5 self-center" />}
                  <button
                    type="button"
                    onClick={clearAllFiltered}
                    className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Item list */}
          <ScrollArea className="h-44">
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                No {noun} match &ldquo;{query}&rdquo;
              </p>
            ) : (
              <div className="divide-y">
                {filtered.map((item) => {
                  const checked = selectedSet.has(item.id);
                  return (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm transition-colors hover:bg-muted/40"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggle(item.id)}
                        id={`target-${item.id}`}
                      />
                      <span className={checked ? "font-medium" : ""}>{item.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      )}

      {/* Selected badges */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {value.map((id) => {
            const found = allItems.find((i) => i.id === id);
            return (
              <Badge key={id} variant="secondary" className="gap-1 pr-1 text-xs">
                {found?.name ?? id.slice(0, 8)}
                <button
                  type="button"
                  onClick={() => toggle(id)}
                  className="rounded hover:text-destructive"
                  aria-label={`Remove ${found?.name ?? id}`}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function DiscountFormDialog({
  discount,
  open,
  onOpenChange,
  lists,
}: {
  discount?: Discount;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lists: DiscountTargetLists;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const existingTargetIds = discount?.targets?.map((t) => t.targetId) ?? [];

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(CreateDiscountSchema),
    defaultValues: {
      name: discount?.name ?? "",
      code: discount?.code ?? "",
      description: discount?.description ?? "",
      type: discount?.type ?? "percentage",
      discountValue: discount?.discountValue ?? 10,
      scope: (discount?.scope ?? "all_products") as DiscountScope,
      targetIds: existingTargetIds,
      maxTotalUses: discount?.maxTotalUses ?? "",
      maxUsesPerCustomer: discount?.maxUsesPerCustomer ?? "",
      startsAt: toDateInput(discount?.startsAt),
      endsAt: toDateInput(discount?.endsAt),
      isActive: discount?.isActive ?? true,
    },
  });

  const type = useWatch({ control: form.control, name: "type" });
  const scope = useWatch({ control: form.control, name: "scope" }) as DiscountScope;

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    if (!next) {
      form.reset();
      setServerError(null);
    }
    onOpenChange(next);
  }

  function onSubmit(values: FormOutput) {
    setServerError(null);
    startTransition(async () => {
      const result = discount
        ? await updateDiscountAction({
            id: discount.id,
            name: values.name,
            description: values.description,
            type: values.type,
            discountValue: values.discountValue,
            startsAt: values.startsAt,
            endsAt: values.endsAt,
            isActive: values.isActive,
            maxTotalUses: values.maxTotalUses,
            maxUsesPerCustomer: values.maxUsesPerCustomer,
            scope: values.scope,
            targetIds: values.targetIds,
          })
        : await createDiscountAction(values);
      if (!result?.data) {
        setServerError(result?.serverError ?? "Please check the highlighted fields.");
        return;
      }
      toast.success(discount ? "Discount updated" : "Discount created", { description: values.code });
      handleOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>{discount ? `Edit ${discount.code}` : "New discount"}</DialogTitle>
          <DialogDescription>Customers enter the code at checkout. Codes are stored uppercase.</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <form id="discount-form" onSubmit={form.handleSubmit(onSubmit)} noValidate className="py-1">
            <FieldGroup className="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField form={form} name="name" label="Offer name" autoFocus placeholder="Dashain 10%" />
                <TextField
                  form={form}
                  name="code"
                  label="Code"
                  placeholder="DASHAIN10"
                  className="font-mono uppercase"
                  disabled={Boolean(discount)}
                  description={discount ? "Codes cannot be changed." : undefined}
                />
              </div>
              <SelectField form={form} name="scope" label="Applies to" options={SCOPE_OPTIONS} />
              {scope !== "all_products" && (
                <Controller
                  control={form.control}
                  name="targetIds"
                  render={({ field, fieldState }) => (
                    <TargetPicker
                      scope={scope}
                      lists={lists}
                      value={field.value ?? []}
                      onChange={field.onChange}
                      error={fieldState.error?.message}
                    />
                  )}
                />
              )}
              <SelectField form={form} name="type" label="Type" options={TYPE_OPTIONS} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  form={form}
                  name="discountValue"
                  label={type === "percentage" ? "Percent off" : "Amount off"}
                  type="number"
                  min={0}
                  step="0.01"
                  description={type === "percentage" ? "Up to 100." : undefined}
                />
                <TextField form={form} name="maxUsesPerCustomer" label="Uses per customer" optional type="number" min={1} step="1" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField form={form} name="maxTotalUses" label="Total uses" optional type="number" min={1} step="1" description="Blank means unlimited." />
                <div />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField form={form} name="startsAt" label="Starts" type="date" />
                <TextField form={form} name="endsAt" label="Ends" type="date" />
              </div>
              <TextField form={form} name="description" label="Internal note" optional multiline />
              <SwitchField form={form} name="isActive" label="Active" description="Turn off to retire the code without deleting it." />
              <ServerErrorAlert error={serverError} />
            </FieldGroup>
          </form>
        </div>

        <DialogFooter className="shrink-0 border-t pt-4">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="discount-form" disabled={isPending}>
            {isPending && <Spinner />}
            {discount ? "Save changes" : "Create discount"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CreateDiscountButton({ lists }: { lists: DiscountTargetLists }) {
  const [open, setOpen] = useState(false);
  return (
    <CapacityGate entitlement={ENTITLEMENT_KEYS.MAX_ACTIVE_DISCOUNTS} fallback={<UpgradePrompt message="You've reached your active discount limit." />}>
      <Button onClick={() => setOpen(true)}>
        <Plus /> New discount
      </Button>
      <DiscountFormDialog open={open} onOpenChange={setOpen} lists={lists} />
    </CapacityGate>
  );
}
