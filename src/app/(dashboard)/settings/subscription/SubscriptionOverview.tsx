"use client";

import type { ResolvedEntitlement, SubscriptionPlan, TenantSubscription, UsageMeter } from "@/lib/api/subscription/types";
import { ENTITLEMENT_LABELS } from "@/lib/api/subscription/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowUpCircle, Check, Crown, Infinity } from "lucide-react";

function statusColor(status: string) {
  switch (status) {
    case "active": return "default";
    case "trialing": return "secondary";
    case "past_due": return "destructive";
    case "canceled": return "outline";
    default: return "secondary";
  }
}

function MeterRow({ meter }: { meter: UsageMeter }) {
  const label = ENTITLEMENT_LABELS[meter.key] ?? meter.key;
  const percent = meter.unlimited ? 0 : meter.limit ? Math.min(100, (meter.used / meter.limit) * 100) : 0;
  const isNearLimit = !meter.unlimited && percent >= 80;
  const isAtLimit = !meter.unlimited && percent >= 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className={isAtLimit ? "font-medium text-destructive" : isNearLimit ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"}>
          {meter.unlimited ? (
            <span className="flex items-center gap-1">
              {meter.used} used <Infinity className="size-3.5" />
            </span>
          ) : (
            `${meter.used} / ${meter.limit}`
          )}
        </span>
      </div>
      {!meter.unlimited && (
        <Progress
          value={percent}
          className={`h-2 ${isAtLimit ? "[&>div]:bg-destructive" : isNearLimit ? "[&>div]:bg-orange-500" : ""}`}
        />
      )}
    </div>
  );
}

function EntitlementRow({ ent }: { ent: ResolvedEntitlement }) {
  const label = ENTITLEMENT_LABELS[ent.key] ?? ent.key;

  let valueDisplay: React.ReactNode;
  switch (ent.ruleType) {
    case "numeric":
      valueDisplay = ent.valueNumeric === -1 ? <Infinity className="size-4" /> : String(ent.valueNumeric ?? 0);
      break;
    case "boolean":
      valueDisplay = ent.valueBoolean ? (
        <Check className="size-4 text-green-600" />
      ) : (
        <span className="text-muted-foreground">—</span>
      );
      break;
    case "multi_select":
    case "tier":
      valueDisplay = ent.valueList?.length ? ent.valueList.join(", ") : "—";
      break;
    default:
      valueDisplay = "—";
  }

  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span>{label}</span>
      <span className="font-mono text-muted-foreground">{valueDisplay}</span>
    </div>
  );
}

function formatPrice(amount: string, currency: string) {
  const num = parseFloat(amount);
  if (num === 0) return "Free";
  const symbols: Record<string, string> = { NPR: "Rs.", INR: "₹", USD: "$" };
  return `${symbols[currency] ?? currency} ${num.toLocaleString()}`;
}

export function SubscriptionOverview({
  subscription,
  usage,
  entitlements,
  publicPlans,
}: {
  subscription: TenantSubscription | null;
  usage: UsageMeter[];
  entitlements: ResolvedEntitlement[];
  publicPlans: SubscriptionPlan[];
}) {
  const plan = subscription?.plan;
  const numericEntitlements = entitlements.filter((e) => e.ruleType === "numeric");
  const featureEntitlements = entitlements.filter((e) => e.ruleType !== "numeric");

  return (
    <div className="space-y-6">
      {/* Current plan card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Crown className="size-5 text-yellow-500" />
                {plan?.name ?? "No plan"}
              </CardTitle>
              <CardDescription>
                {plan?.description ?? "You are not currently subscribed to any plan."}
              </CardDescription>
            </div>
            {subscription && (
              <Badge variant={statusColor(subscription.status)}>{subscription.status}</Badge>
            )}
          </div>
        </CardHeader>
        {subscription && (
          <CardContent>
            <div className="grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-muted-foreground">Period start</p>
                <p className="font-medium">{new Date(subscription.currentPeriodStart).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Period end</p>
                <p className="font-medium">{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
              </div>
              {subscription.trialEndsAt && (
                <div>
                  <p className="text-muted-foreground">Trial ends</p>
                  <p className="font-medium">{new Date(subscription.trialEndsAt).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Usage meters */}
      {usage.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Usage</CardTitle>
            <CardDescription>Your current usage against plan limits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {usage.map((meter) => (
              <MeterRow key={meter.key} meter={meter} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Feature entitlements */}
      {featureEntitlements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Features</CardTitle>
            <CardDescription>What your plan includes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {featureEntitlements.map((ent) => (
                <EntitlementRow key={ent.key} ent={ent} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upgrade options */}
      {publicPlans.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpCircle className="size-5 text-primary" />
              Available Plans
            </CardTitle>
            <CardDescription>Compare plans and upgrade when you're ready</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {publicPlans.map((p) => {
                const isCurrent = p.id === subscription?.planId;
                const monthlyNpr = p.prices.find((pr) => pr.currency === "NPR" && pr.interval === "monthly");
                return (
                  <div
                    key={p.id}
                    className={`rounded-lg border p-4 ${isCurrent ? "border-primary bg-primary/5" : ""}`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="font-semibold">{p.name}</h3>
                      {isCurrent && <Badge>Current</Badge>}
                    </div>
                    <p className="mb-3 text-sm text-muted-foreground">{p.description}</p>
                    {monthlyNpr && (
                      <p className="mb-3 text-lg font-bold">
                        {formatPrice(monthlyNpr.amount, "NPR")}
                        <span className="text-sm font-normal text-muted-foreground"> / month</span>
                      </p>
                    )}
                    <div className="mb-3 space-y-1 text-xs text-muted-foreground">
                      {p.entitlements.slice(0, 5).map((ent) => (
                        <div key={ent.id} className="flex items-center gap-1">
                          <Check className="size-3 text-green-600" />
                          <span>
                            {ENTITLEMENT_LABELS[ent.key] ?? ent.key}
                            {ent.ruleType === "numeric" && (
                              <span className="font-mono">
                                {" "}
                                ({ent.valueNumeric === -1 ? "unlimited" : ent.valueNumeric})
                              </span>
                            )}
                          </span>
                        </div>
                      ))}
                      {p.entitlements.length > 5 && (
                        <p className="pl-4">+{p.entitlements.length - 5} more</p>
                      )}
                    </div>
                    {!isCurrent && (
                      <Button size="sm" variant="outline" className="w-full" disabled>
                        Contact to upgrade
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
