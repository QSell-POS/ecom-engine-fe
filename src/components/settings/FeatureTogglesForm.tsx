"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { saveFeatureToggleAction } from "@/lib/api/feature-toggle/action";
import { FEATURE_TOGGLES, type FeatureToggle } from "@/lib/api/feature-toggle/types";

export function FeatureTogglesForm({ toggles }: { toggles: FeatureToggle[] }) {
  const router = useRouter();
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const enabledByKey = new Map(
    toggles.filter((t) => t.level === "organization" && !t.levelId).map((t) => [t.featureKey, t.enabled]),
  );

  function toggle(featureKey: string, enabled: boolean) {
    setPendingKey(featureKey);
    startTransition(async () => {
      const result = await saveFeatureToggleAction({ featureKey, enabled });
      if (result?.data?.toggle) {
        toast.success(`${enabled ? "Enabled" : "Disabled"} ${featureKey.replace(/_/g, " ")}`);
        router.refresh();
      } else {
        toast.error(result?.serverError ?? "Couldn't save the toggle");
      }
      setPendingKey(null);
    });
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {FEATURE_TOGGLES.map((item) => {
        const enabled = enabledByKey.get(item.key) ?? false;
        return (
          <Card key={item.key}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{item.label}</CardTitle>
                  <CardDescription className="mt-1">{item.description}</CardDescription>
                </div>
                <Badge variant="outline" className="shrink-0 text-xs">{item.app}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Switch
                  id={`toggle-${item.key}`}
                  checked={enabled}
                  disabled={isPending && pendingKey === item.key}
                  onCheckedChange={(checked) => toggle(item.key, checked)}
                />
                <Label htmlFor={`toggle-${item.key}`} className="text-sm">
                  {enabled ? "On" : "Off"}
                </Label>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
