"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { SelectField, TextField } from "@/components/common/FormFields";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { loginAction, registerAction } from "@/lib/api/auth/action";
import { LoginSchema, RegisterSchema } from "@/lib/api/auth/validation";
import { AUTH_ROUTES } from "@/lib/api/auth/constants";
import type { PendingUpgrade } from "@/lib/api/auth/types";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";

/**
 * Tenant sign-in. The API returns `accessToken`, which the server action puts
 * in an httpOnly cookie — the token never touches client state.
 */
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({ resolver: zodResolver(LoginSchema), defaultValues: { email: "", password: "" } });

  function onSubmit(values: { email: string; password: string }) {
    setServerError(null);
    startTransition(async () => {
      const result = await loginAction(values);
      if (!result?.data) {
        setServerError(result?.serverError ?? "Check your email and password.");
        return;
      }
      toast.success(`Welcome back, ${result.data.tenant.name}`);
      // The proxy also guards this, so an invalid `next` just lands on the dashboard.
      const next = searchParams.get("next");
      router.replace(next?.startsWith("/") ? next : AUTH_ROUTES.afterLogin);
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
      <FieldGroup className="gap-4">
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" autoFocus placeholder="you@store.com" />
        <TextField form={form} name="password" label="Password" type="password" autoComplete="current-password" />
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
      </FieldGroup>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Spinner />}
        Sign in
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        No store yet?{" "}
        <Link href={AUTH_ROUTES.register} className="font-medium text-foreground underline-offset-4 hover:underline">
          Create one
        </Link>
      </p>
    </form>
  );
}

function redirectToPaymentGateway(upgrade: PendingUpgrade, formRef: React.RefObject<HTMLFormElement | null>) {
  if (upgrade.gateway === "esewa" && upgrade.formAction && upgrade.formFields) {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = upgrade.formAction;
    for (const [key, value] of Object.entries(upgrade.formFields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = value;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    return;
  }

  if (upgrade.gateway === "khalti" && upgrade.redirectUrl) {
    window.location.href = upgrade.redirectUrl;
  }
}

const GATEWAY_OPTIONS = [
  { value: "esewa", label: "eSewa" },
  { value: "khalti", label: "Khalti" },
];

export function RegisterForm({ plan, isPaidPlan }: { plan?: SubscriptionPlan; isPaidPlan?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const planSlug = searchParams.get("plan") ?? undefined;

  const price = plan?.prices.find((p) => Number(p.amount) > 0 && p.currency === "NPR" && p.interval === "monthly")
    ?? plan?.prices.find((p) => Number(p.amount) > 0);

  const form = useForm({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      planSlug,
      gateway: isPaidPlan ? ("esewa" as const) : undefined,
    },
  });

  function onSubmit(values: { name: string; email: string; password: string; planSlug?: string; gateway?: "esewa" | "khalti" }) {
    setServerError(null);
    startTransition(async () => {
      const result = await registerAction({ ...values, planSlug });
      if (!result?.data) {
        setServerError(result?.serverError ?? "Please check the highlighted fields.");
        return;
      }

      const upgrade = result.data.pendingUpgrade;
      if (upgrade) {
        toast.success("Store created — redirecting to payment…");
        redirectToPaymentGateway(upgrade, formRef);
        return;
      }

      toast.success("Store created", { description: "Next: add your first products." });
      router.replace(AUTH_ROUTES.afterLogin);
    });
  }

  return (
    <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
      {isPaidPlan && plan && price && (
        <div className="rounded-lg border bg-muted/50 p-4 text-sm">
          <p className="font-medium">{plan.name} plan</p>
          <p className="text-muted-foreground">
            {price.currency} {Number(price.amount).toLocaleString()}/{price.interval === "yearly" ? "yr" : "mo"}
          </p>
        </div>
      )}

      <FieldGroup className="gap-4">
        <TextField form={form} name="name" label="Store name" autoFocus placeholder="Northwind Goods" />
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" placeholder="you@store.com" />
        <TextField
          form={form}
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          description="At least 8 characters."
        />
        {isPaidPlan && (
          <SelectField
            form={form}
            name="gateway"
            label="Pay with"
            options={GATEWAY_OPTIONS}
            placeholder="Select payment method"
          />
        )}
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
      </FieldGroup>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Spinner />}
        {isPaidPlan ? "Create store & pay" : "Create store"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have a store?{" "}
        <Link href={AUTH_ROUTES.login} className="font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
