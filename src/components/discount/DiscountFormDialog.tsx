"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { SelectField, SwitchField, TextField } from "@/components/common/FormFields";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { createDiscountAction, updateDiscountAction } from "@/lib/api/discount/action";
import { DISCOUNT_SCOPE_LABELS, DISCOUNT_TYPE_LABELS, type Discount, type DiscountScope } from "@/lib/api/discount/types";
import { CreateDiscountSchema } from "@/lib/api/discount/validation";
import type { Product } from "@/lib/api/product/types";
import type { Category } from "@/lib/api/category/types";
import type { Brand } from "@/lib/api/brand/types";

type Input = z.input<typeof CreateDiscountSchema>;
type Output = z.output<typeof CreateDiscountSchema>;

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
  const items =
    scope === "specific_products"
      ? lists.products
      : scope === "specific_categories"
        ? lists.categories
        : lists.brands;

  const label =
    scope === "specific_products"
      ? "Products"
      : scope === "specific_categories"
        ? "Categories"
        : "Brands";

  const toggle = (id: string) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
          No {label.toLowerCase()} found.
        </p>
      ) : (
        <ScrollArea className="h-44 rounded-md border">
          <div className="divide-y">
            {items.map((item) => (
              <label key={item.id} className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted/40">
                <Checkbox
                  checked={value.includes(item.id)}
                  onCheckedChange={() => toggle(item.id)}
                  id={`target-${item.id}`}
                />
                <span>{item.name}</span>
              </label>
            ))}
          </div>
        </ScrollArea>
      )}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {value.map((id) => {
            const found = items.find((i) => i.id === id);
            return (
              <Badge key={id} variant="secondary" className="gap-1 pr-1 text-xs">
                {found?.name ?? id.slice(0, 8)}
                <button type="button" onClick={() => toggle(id)} className="rounded hover:text-destructive">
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

  const form = useForm<Input, unknown, Output>({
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

  function onSubmit(values: Output) {
    setServerError(null);
    startTransition(async () => {
      const result = discount
        ? await updateDiscountAction({
            id: discount.id,
            name: values.name,
            description: values.description,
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
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{discount ? `Edit ${discount.code}` : "New discount"}</DialogTitle>
          <DialogDescription>Customers enter the code at checkout. Codes are stored uppercase.</DialogDescription>
        </DialogHeader>

        <form id="discount-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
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
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </form>

        <DialogFooter>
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
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus /> New discount
      </Button>
      <DiscountFormDialog open={open} onOpenChange={setOpen} lists={lists} />
    </>
  );
}
