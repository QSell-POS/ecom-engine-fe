"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { UpgradePrompt } from "./UpgradePrompt";

const PLAN_LIMIT_PREFIX = "[PLAN_LIMIT] ";

export function isPlanLimitError(error: string): boolean {
  return error.startsWith(PLAN_LIMIT_PREFIX);
}

export function getPlanLimitMessage(error: string): string {
  return error.slice(PLAN_LIMIT_PREFIX.length);
}

export function ServerErrorAlert({ error }: { error: string | null }) {
  if (!error) return null;
  if (isPlanLimitError(error)) {
    return <UpgradePrompt message={getPlanLimitMessage(error)} />;
  }
  return (
    <Alert variant="destructive">
      <AlertDescription>{error}</AlertDescription>
    </Alert>
  );
}
