import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MarketplaceCard } from "@/components/launcher/marketplace-card";
import { Button } from "@/components/ui/button";
import { getMarketplaceApps } from "@/lib/api/launcher/service";
import type { AppId } from "@/lib/api/launcher/types";

export const metadata: Metadata = { title: "Marketplace" };

export default async function MarketplacePage() {
  const apps = await getMarketplaceApps();

  return (
    <>
      <div className="mb-8 flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/" aria-label="Back to your apps">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Marketplace</h1>
          <p className="text-muted-foreground">
            Browse and activate business apps. Each app is independently priced and subscribed.
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {apps.map((app) => (
          <MarketplaceCard
            key={app.id}
            appId={app.id as AppId}
            isActivated={app.isActivated}
            monthlyPrice={app.monthlyPrice}
            yearlyPrice={app.yearlyPrice}
            currency={app.currency}
            features={app.features}
          />
        ))}
      </div>
    </>
  );
}
