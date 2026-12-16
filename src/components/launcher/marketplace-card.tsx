"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { AppId } from "@/lib/api/launcher/types";
import { APP_META } from "@/lib/api/launcher/types";
import { activateAppAction, deactivateAppAction } from "@/lib/api/launcher/action";

export function MarketplaceCard({
  appId,
  isActivated,
  monthlyPrice,
  yearlyPrice,
  currency,
  features,
}: {
  appId: AppId;
  isActivated: boolean;
  monthlyPrice: string | null;
  yearlyPrice: string | null;
  currency: string;
  features: string[];
}) {
  const meta = APP_META[appId];
  const [isPending, startTransition] = useTransition();

  function handleActivate() {
    startTransition(async () => {
      const result = await activateAppAction({ appId });
      if (result?.data?.app) {
        toast.success(`${meta.name} activated`);
      } else {
        toast.error(result?.serverError ?? "Failed to activate");
      }
    });
  }

  function handleDeactivate() {
    startTransition(async () => {
      const result = await deactivateAppAction({ appId });
      if (result?.data?.success) {
        toast.success(`${meta.name} deactivated`);
      } else {
        toast.error(result?.serverError ?? "Failed to deactivate");
      }
    });
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <span className="text-3xl">{meta.icon}</span>
          {isActivated && <Badge>Active</Badge>}
        </div>
        <CardTitle className="text-lg">{meta.name}</CardTitle>
        <CardDescription>{meta.tagline}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <p className="text-sm text-muted-foreground">{meta.description}</p>
        {features.length > 0 && (
          <ul className="space-y-1">
            {features.map((f) => (
              <li key={f} className="text-sm flex items-center gap-2">
                <span className="text-green-500">✓</span> {f}
              </li>
            ))}
          </ul>
        )}
        {monthlyPrice && (
          <div className="pt-2">
            <p className="text-sm text-muted-foreground">
              {currency} {monthlyPrice}/mo
              {yearlyPrice && <span className="ml-2">or {currency} {yearlyPrice}/yr</span>}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2">
        {isActivated ? (
          appId === "commerce" ? (
            <Button variant="outline" className="w-full" disabled>
              Included with every plan
            </Button>
          ) : (
            <Button variant="outline" className="w-full" onClick={handleDeactivate} disabled={isPending}>
              {isPending && <Spinner />}
              Deactivate {meta.name}
            </Button>
          )
        ) : (
          <Button className="w-full" onClick={handleActivate} disabled={isPending}>
            {isPending && <Spinner />}
            Activate {meta.name}
          </Button>
        )}
        {isActivated && (
          <Link
            href="/settings/subscription"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Manage subscription
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
