import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/global/notification-bell";
import { LauncherUserMenu } from "@/components/launcher/launcher-user-menu";
import { getOwnerToken, getTenantSummary } from "@/lib/api/session";
import { ROUTES } from "@/lib/constants/routes";

export default async function LauncherLayout({ children }: { children: React.ReactNode }) {
  const [token, tenant] = await Promise.all([getOwnerToken(), getTenantSummary()]);
  if (!token) redirect(ROUTES.login);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-background px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-[13px] font-semibold text-primary-foreground">
              E
            </span>
            <span className="text-sm font-semibold tracking-tight">EcomEngine</span>
          </Link>
          {tenant?.name && (
            <span className="hidden border-l pl-4 text-sm text-muted-foreground sm:inline">{tenant.name}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/marketplace">
              <Store className="mr-1.5 size-4" />
              Marketplace
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.dashboard}>Dashboard</Link>
          </Button>
          <NotificationBell />
          <LauncherUserMenu name={tenant?.name ?? "Your store"} subtitle={tenant?.email} />
        </div>
      </header>
      <main className="flex-1 px-6 py-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
