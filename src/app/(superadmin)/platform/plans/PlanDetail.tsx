"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DetailFields, DetailSection } from "@/components/data-grid";
import { ENTITLEMENT_LABELS } from "@/lib/api/subscription/constants";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";
import { APP_META, type AppId } from "@/lib/api/launcher/types";

function appLabel(app: string | null) {
  if (!app) return "All apps (platform plan)";
  return APP_META[app as AppId]?.name ?? app;
}

const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const date = (value?: string) => (value ? dateTime.format(new Date(value)) : null);

function formatPrice(amount: string, currency: string) {
  const num = parseFloat(amount);
  if (num === 0) return "Free";
  const symbols: Record<string, string> = { NPR: "Rs.", INR: "₹", USD: "$" };
  return `${symbols[currency] ?? currency} ${num.toLocaleString()}`;
}

export function PlanDetail({ plan }: { plan: SubscriptionPlan }) {
  return (
    <div className="max-w-3xl space-y-10">
      <DetailSection title="Overview">
        {plan.description ? (
          <p className="max-w-prose text-sm leading-6 whitespace-pre-line text-foreground/85">{plan.description}</p>
        ) : (
          <p className="text-sm text-muted-foreground">No description.</p>
        )}
        <DetailFields
          items={[
            ["Slug", plan.slug],
            ["App", appLabel(plan.app)],
            ["Default plan", plan.isDefault ? "Yes" : "No"],
            ["Show on landing page", plan.showOnLandingPage ? "Yes" : "No"],
            ["Sort order", plan.sortOrder],
          ]}
        />
      </DetailSection>

      <DetailSection
        title={`Pricing${plan.prices.length ? ` · ${plan.prices.length}` : ""}`}
        action={
          <Link
            href={`/platform/plans/${plan.id}/edit`}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Edit pricing
          </Link>
        }
      >
        {plan.prices.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {plan.prices.map((price) => (
              <Badge key={price.id} variant="outline" className="text-xs">
                {formatPrice(price.amount, price.currency)} / {price.interval}
                {price.trialDays > 0 && ` (${price.trialDays}d trial)`}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No pricing configured.</p>
        )}
      </DetailSection>

      <DetailSection title={`Entitlements${plan.entitlements.length ? ` · ${plan.entitlements.length}` : ""}`}>
        {plan.entitlements.length > 0 ? (
          <dl className="divide-y border-y text-sm">
            {plan.entitlements.map((ent) => (
              <div key={ent.id} className="grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)] gap-4 py-2.5">
                <dt className="text-muted-foreground">{ENTITLEMENT_LABELS[ent.key] ?? ent.key}</dt>
                <dd className="font-mono text-sm">
                  {ent.ruleType === "numeric"
                    ? ent.valueNumeric === -1
                      ? "Unlimited"
                      : ent.valueNumeric
                    : ent.ruleType === "boolean"
                      ? ent.valueBoolean
                        ? "Yes"
                        : "No"
                      : ent.valueList?.join(", ")}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No entitlements configured.</p>
        )}
      </DetailSection>

      <DetailSection title="Activity">
        <DetailFields
          items={[
            ["Updated", date(plan.updatedAt)],
            ["Created", date(plan.createdAt)],
          ]}
        />
      </DetailSection>
    </div>
  );
}
