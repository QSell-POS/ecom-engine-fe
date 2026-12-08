"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { TextField, SelectField } from "@/components/common/FormFields";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createTenantAction } from "@/lib/api/subscription/action";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";

const CreateTenantSchema = z.object({
  name: z.string().min(2, "Store name must be at least 2 characters").max(50),
  subdomain: z
    .string()
    .min(2, "At least 2 characters")
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only"),
  adminName: z.string().min(2, "Admin name must be at least 2 characters").max(120),
  adminEmail: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters").max(72),
  planId: z.string().min(1, "Select a plan"),
});

type CreateTenantValues = z.infer<typeof CreateTenantSchema>;

export function CreateTenantDialog({
  open,
  onOpenChange,
  plans,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: SubscriptionPlan[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<CreateTenantValues>({
    resolver: zodResolver(CreateTenantSchema),
    defaultValues: { name: "", subdomain: "", adminName: "", adminEmail: "", password: "", planId: "" },
  });

  function onSubmit(values: CreateTenantValues) {
    setServerError(null);
    startTransition(async () => {
      try {
        await createTenantAction(values);
        toast.success("Tenant created", { description: `${values.name} is ready.` });
        form.reset();
        onOpenChange(false);
        router.refresh();
      } catch (err) {
        setServerError(err instanceof Error ? err.message : "Failed to create tenant");
      }
    });
  }

  const activePlans = plans.filter((p) => p.status !== "archived");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create tenant</DialogTitle>
          <DialogDescription>Provision a new store with an owner account and subscription plan.</DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FieldGroup className="gap-4">
            <TextField form={form} name="name" label="Store name" placeholder="Northwind Goods" autoFocus />
            <TextField form={form} name="subdomain" label="Subdomain" placeholder="northwind" description="Lowercase letters, numbers and hyphens." />
            <TextField form={form} name="adminName" label="Admin name" placeholder="Jane Doe" />
            <TextField form={form} name="adminEmail" label="Admin email" type="email" placeholder="jane@northwind.com" />
            <TextField form={form} name="password" label="Initial password" type="password" description="At least 8 characters." />
            <SelectField
              form={form}
              name="planId"
              label="Plan"
              placeholder="Select a plan"
              options={activePlans.map((p) => ({ value: p.id, label: p.name }))}
            />
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              Create tenant
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
