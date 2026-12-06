import { getMySubscription, getMyUsage, getMyEntitlements, getPublicPlans } from "@/lib/api/subscription/service";
import { SubscriptionOverview } from "./SubscriptionOverview";

export default async function SubscriptionPage() {
  const [subscription, usage, entitlements, publicPlans] = await Promise.all([
    getMySubscription().catch(() => null),
    getMyUsage().catch(() => []),
    getMyEntitlements().catch(() => []),
    getPublicPlans().catch(() => []),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subscription & Plan</h1>
        <p className="text-sm text-muted-foreground">View your current plan, usage, and available upgrades</p>
      </div>
      <SubscriptionOverview
        subscription={subscription}
        usage={usage ?? []}
        entitlements={entitlements ?? []}
        publicPlans={publicPlans}
      />
    </div>
  );
}
