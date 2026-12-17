import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, ChevronDown, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationBell } from "@/components/global/notification-bell";
import { LauncherUserMenu } from "@/components/launcher/launcher-user-menu";
import { getOwnerToken, getTenantSummary } from "@/lib/api/session";
import { ROUTES } from "@/lib/constants/routes";

export default async function LauncherLayout({ children }: { children: React.ReactNode }) {
  const [token, tenant] = await Promise.all([getOwnerToken(), getTenantSummary()]);
  if (!token) redirect(ROUTES.login);

  const orgInitial = (tenant?.name ?? "O").trim().charAt(0).toUpperCase();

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

          {/* Org switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="ml-2 gap-2">
                <span className="flex size-5 items-center justify-center rounded bg-muted text-[11px] font-semibold">
                  {orgInitial}
                </span>
                <span className="hidden max-w-32 truncate text-sm sm:inline">{tenant?.name ?? "Organization"}</span>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Current organization</DropdownMenuLabel>
              <DropdownMenuItem disabled>
                <Building2 className="mr-2 size-4" />
                {tenant?.name ?? "Organization"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={ROUTES.login}>
                  <Building2 className="mr-2 size-4" />
                  Switch organization
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
