"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { SelectField, TextField } from "@/components/common/FormFields";
import { ServerErrorAlert } from "@/components/subscription/ServerErrorAlert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { createCustomerAction } from "@/lib/api/customer/action";
import { CreateCustomerSchema } from "@/lib/api/customer/validation";
import { CUSTOMER_CHANNELS } from "@/lib/api/customer/types";
import { ORDER_CHANNEL_LABELS } from "@/lib/api/order/types";
import { CapacityGate } from "@/components/subscription/EntitlementProvider";
import { UpgradePrompt } from "@/components/subscription/UpgradePrompt";
import { ENTITLEMENT_KEYS } from "@/lib/api/subscription/constants";

const CHANNEL_OPTIONS = CUSTOMER_CHANNELS.map((channel) => ({ value: channel, label: ORDER_CHANNEL_LABELS[channel] }));

type Input = z.input<typeof CreateCustomerSchema>;
type Output = z.output<typeof CreateCustomerSchema>;

/** Adding a customer by hand — phone orders, walk-ins, chat shoppers. */
export function CustomerFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<Input, unknown, Output>({
    resolver: zodResolver(CreateCustomerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "", channel: "manual" },
  });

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
      const result = await createCustomerAction(values);
      if (!result?.data) {
        setServerError(result?.serverError ?? "Please check the highlighted fields.");
        return;
      }
      toast.success("Customer added", { description: values.email });
      handleOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New customer</DialogTitle>
          <DialogDescription>They can sign in later with a password reset, or shop as a guest.</DialogDescription>
        </DialogHeader>

        <form id="customer-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField form={form} name="firstName" label="First name" autoFocus />
              <TextField form={form} name="lastName" label="Last name" optional />
            </div>
            <TextField form={form} name="email" label="Email" type="email" placeholder="shopper@example.com" />
            <TextField form={form} name="phone" label="Phone" optional type="tel" />
            <SelectField form={form} name="channel" label="Channel" options={CHANNEL_OPTIONS} description="Where this customer came from." />
            <TextField form={form} name="password" label="Password" optional type="password" description="Leave blank to let them set their own." />
            <ServerErrorAlert error={serverError} />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="customer-form" disabled={isPending}>
            {isPending && <Spinner />}
            Add customer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CreateCustomerButton() {
  const [open, setOpen] = useState(false);
  return (
    <CapacityGate entitlement={ENTITLEMENT_KEYS.MAX_CUSTOMERS} fallback={<UpgradePrompt message="You've reached your customer limit." />}>
      <Button onClick={() => setOpen(true)}>
        <Plus /> New customer
      </Button>
      <CustomerFormDialog open={open} onOpenChange={setOpen} />
    </CapacityGate>
  );
}
