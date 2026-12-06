"use client";

import { useEntitlements } from "./EntitlementProvider";
import { Button } from "@/components/ui/button";
import { ArrowUpCircle } from "lucide-react";
import Link from "next/link";

export function UpgradePrompt({
  message = "You've reached the limit on your current plan.",
  className,
}: {
  message?: string;
  className?: string;
}) {
  const { planName } = useEntitlements();

  return (
    <div className={`flex items-center gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-900 dark:bg-orange-950/30 ${className ?? ""}`}>
      <ArrowUpCircle className="size-5 shrink-0 text-orange-600 dark:text-orange-400" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-orange-800 dark:text-orange-200">{message}</p>
        {planName && (
          <p className="text-xs text-orange-600 dark:text-orange-400">
            Current plan: {planName}
          </p>
        )}
      </div>
      <Button asChild size="sm" variant="outline" className="shrink-0">
        <Link href="/settings/account">Upgrade</Link>
      </Button>
    </div>
  );
}
