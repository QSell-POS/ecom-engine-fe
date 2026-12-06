import React from "react";
import { getPlatformToken } from "@/lib/api/subscription/action";
import Link from "next/link";
import { CreditCard, Users, LogOut } from "lucide-react";
import { platformLogout } from "@/lib/api/subscription/action";
import { AppScrollArea } from "@/components/common/AppScrollArea";
import { Button } from "@/components/ui/button";

async function PlatformNav() {
  return (
    <nav className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center gap-6">
        <Link href="/platform/plans" className="flex items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-purple-600 text-[13px] font-semibold text-white">
            S
          </span>
          <span className="text-sm font-semibold tracking-tight">Superadmin</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/platform/plans"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <CreditCard className="size-4" />
            Plans
          </Link>
          <Link
            href="/platform/tenants"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <Users className="size-4" />
            Tenants
          </Link>
        </div>
      </div>
      <form action={platformLogout}>
        <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
          <LogOut className="size-4" />
          Sign out
        </Button>
      </form>
    </nav>
  );
}

export default async function SuperadminLayout({ children }: { children: React.ReactNode }) {
  const token = await getPlatformToken();

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-clip">
      {token && <PlatformNav />}
      <AppScrollArea>
        <div className="group/page mx-auto w-full max-w-7xl px-6 pt-8 pb-16 has-data-workspace:max-w-none has-data-workspace:p-0">
          {children}
        </div>
      </AppScrollArea>
    </div>
  );
}
