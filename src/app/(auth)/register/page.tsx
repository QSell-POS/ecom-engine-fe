import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/AuthForm";
import { getPublicPlans } from "@/lib/api/subscription/service";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";

export const metadata: Metadata = { title: "Create your store" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { plan: planSlug } = await searchParams;
  const slug = typeof planSlug === "string" ? planSlug : undefined;

  let selectedPlan: SubscriptionPlan | undefined;
  if (slug) {
    try {
      const plans = await getPublicPlans();
      selectedPlan = plans.find((p) => p.slug === slug);
    } catch {
      // Plans unavailable — register still works, just no plan summary shown
    }
  }

  const isPaid = selectedPlan
    ? selectedPlan.prices.some((p) => Number(p.amount) > 0) && !selectedPlan.isDefault
    : false;

  return (
    <>
      <div className="space-y-1 text-center">
        <h2 className="text-lg font-semibold tracking-tight">Create your store</h2>
        <p className="text-sm text-muted-foreground">One account runs your catalog, orders and storefront.</p>
      </div>
      <Suspense>
        <RegisterForm plan={selectedPlan} isPaidPlan={isPaid} />
      </Suspense>
    </>
  );
}
