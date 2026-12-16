"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  ReceiptText,
  Wallet,
  Package,
  Users,
  Clock,
  BarChart3,
  Settings,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { POS_ROUTES } from "@/lib/api/pos/constants";
import { useFeatureToggle } from "@/hooks/use-feature-toggle";

const NAV_ITEMS = [
  { label: "Register", href: POS_ROUTES.register, icon: ShoppingCart },
  { label: "Sales & Returns", href: POS_ROUTES.sales, icon: ReceiptText },
  { label: "Purchases & Returns", href: POS_ROUTES.purchases, icon: Wallet },
  { label: "Products", href: POS_ROUTES.products, icon: Package },
  { label: "Contacts", href: POS_ROUTES.contacts, icon: Users },
  { label: "Shifts", href: POS_ROUTES.shift, icon: Clock },
  { label: "Reports", href: POS_ROUTES.reports, icon: BarChart3 },
  { label: "Settings", href: POS_ROUTES.settings, icon: Settings },
];

export function PosSidebar({ tenant }: { tenant: { name: string } }) {
  const pathname = usePathname();
  const registerSessions = useFeatureToggle("register_sessions");

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r bg-background">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <span className="font-semibold text-sm truncate">{tenant.name} — POS</span>
      </div>
      <nav className="flex-1 overflow-auto px-2 py-2 space-y-0.5">
        {NAV_ITEMS.filter((item) => item.href !== POS_ROUTES.shift || registerSessions).map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
