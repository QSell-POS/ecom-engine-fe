import type { Metadata } from "next";
import Link from "next/link";
import { AppCard } from "@/components/launcher/app-card";
import { Button } from "@/components/ui/button";
import { getMarketplaceApps } from "@/lib/api/launcher/service";
import type { AppId } from "@/lib/api/launcher/types";
import { APP_META } from "@/lib/api/launcher/types";

export const metadata: Metadata = { title: "Your Apps" };

export default async function LauncherPage() {
  const apps = await getMarketplaceApps();
  const activeApps = apps.filter((app) => app.isActivated);
  const inactiveApps = apps.filter((app) => !app.isActivated);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Your apps</h1>
        <p className="text-muted-foreground">
          Switch between your activated business apps or browse the marketplace for more.
        </p>
      </div>

      {activeApps.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeApps.map((app) => (
            <AppCard key={app.id} appId={app.id as AppId} status="active" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-muted-foreground mb-4">No apps activated yet. Visit the marketplace to get started.</p>
          <Button asChild>
            <Link href="/marketplace">Browse marketplace</Link>
          </Button>
        </div>
      )}

      {inactiveApps.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Available apps</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {inactiveApps.map((app) => {
              const meta = APP_META[app.id as AppId];
              return (
                <Link
                  key={app.id}
                  href="/marketplace"
                  className="rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <span className="text-2xl">{meta.icon}</span>
                  <p className="mt-2 text-sm font-medium">{app.name}</p>
                  <p className="text-xs text-muted-foreground">{app.tagline}</p>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
