"use client";

import { useUsageMeter } from "./EntitlementProvider";
import { ENTITLEMENT_LABELS, type EntitlementKey } from "@/lib/api/subscription/constants";
import { Progress } from "@/components/ui/progress";

export function UsageMeterBar({ entitlement }: { entitlement: EntitlementKey }) {
  const meter = useUsageMeter(entitlement);
  if (!meter) return null;

  const label = ENTITLEMENT_LABELS[entitlement] ?? entitlement;
  const percent = meter.unlimited ? 0 : meter.limit ? Math.min(100, (meter.used / meter.limit) * 100) : 0;
  const isNearLimit = !meter.unlimited && percent >= 80;
  const isAtLimit = !meter.unlimited && percent >= 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className={isAtLimit ? "text-destructive font-medium" : isNearLimit ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"}>
          {meter.unlimited ? `${meter.used} used (unlimited)` : `${meter.used} / ${meter.limit}`}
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
