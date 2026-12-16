import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SetupWizardHost } from "@/components/global/setup-wizard-host";
import { StatusLabel, type StatusTone } from "@/components/common/StatusLabel";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { fetchDashboard, type DashboardData } from "@/lib/api/analytics";
import { getStoreProfile } from "@/lib/api/theme/service";
import { getActivatedApps } from "@/lib/api/launcher/service";
import { DEFAULT_CURRENCY } from "@/lib/constants/money";

export const metadata: Metadata = { title: "Dashboard" };

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";

const ORDER_TONE: Record<string, StatusTone> = {
  pending: "warning",
  confirmed: "success",
  processing: "neutral",
  shipped: "neutral",
  delivered: "success",
  cancelled: "danger",
  refunded: "neutral",
};

const ORDER_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatRelativeTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = Date.now() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs} hr ago`;
  return `${Math.floor(diffHrs / 24)} days ago`;
}

function StatTile({ label, value, change, upIsGood }: { label: string; value: string; change: number; upIsGood: boolean }) {
  const up = change >= 0;
  const good = up === upIsGood;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="space-y-1.5 bg-card px-5 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      <p className="flex items-center gap-1 text-sm">
        <span className={cn("inline-flex items-center gap-0.5 font-medium", good ? "text-success" : "text-destructive")}>
          <Arrow className="size-3.5" aria-hidden />
          {up ? "+" : "−"}
          {Math.abs(change)}%
        </span>
        <span className="text-muted-foreground">vs last month</span>
      </p>
    </div>
  );
}

function Panel({ title, description, action, children, className }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-md border bg-card", className)}>
      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function PanelLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center gap-1 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {children} <ArrowRight className="size-3.5" />
    </Link>
  );
}

function DashboardContent({ data, currency }: { data: DashboardData; currency: string }) {
  const { metrics, revenueByMonth, recentOrders, lowStock } = data;

  const statTiles = [
    { label: "Revenue", value: formatCurrency(metrics.revenue.value, currency), change: metrics.revenue.change, upIsGood: true },
    { label: "Orders", value: formatNumber(metrics.orders.value), change: metrics.orders.change, upIsGood: true },
    { label: "Customers", value: formatNumber(metrics.customers.value), change: metrics.customers.change, upIsGood: true },
    { label: "Refunds", value: formatCurrency(metrics.refunds.value, currency), change: metrics.refunds.change, upIsGood: false },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Key metrics" className="grid gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 xl:grid-cols-4">
        {statTiles.map((tile) => (
          <StatTile key={tile.label} {...tile} />
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Revenue" description="Last 12 months">
          <div className="px-3 pb-4">
            <RevenueChart data={revenueByMonth} currency={currency} />
          </div>
        </Panel>

        <Panel title="Low stock" description="Products at or below their alert level" action={<PanelLink href="/products">Products</PanelLink>}>
          {lowStock.length === 0 ? (
            <p className="border-t px-5 py-4 text-sm text-muted-foreground">All products are well stocked.</p>
          ) : (
            <ul className="divide-y border-t">
              {lowStock.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <span className="truncate font-medium">{item.name}</span>
                  {item.stock === 0 ? (
                    <StatusLabel tone="danger">Out of stock</StatusLabel>
                  ) : (
                    <StatusLabel tone="warning">{item.stock} left</StatusLabel>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Recent orders" description="The latest orders placed in your store">
        {recentOrders.length === 0 ? (
          <p className="border-t px-5 py-4 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-9 pl-5 text-xs font-medium text-muted-foreground">Order</TableHead>
                <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Customer</TableHead>
                <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Status</TableHead>
                <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Placed</TableHead>
                <TableHead className="h-9 pr-5 text-right text-xs font-medium text-muted-foreground">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="py-3 pl-5 font-medium tabular-nums">#{order.id}</TableCell>
                  <TableCell className="px-4 py-3">
                    <p>{order.customer}</p>
                    <p className="text-muted-foreground">{order.product}</p>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <StatusLabel tone={ORDER_TONE[order.status] ?? "neutral"}>{ORDER_LABEL[order.status] ?? order.status}</StatusLabel>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-muted-foreground">{formatRelativeTime(order.placedAt)}</TableCell>
                  <TableCell className="py-3 pr-5 text-right font-medium tabular-nums">{formatCurrency(order.amount, currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>
    </div>
  );
}

const EMPTY_DASHBOARD: DashboardData = {
  metrics: {
    revenue: { value: 0, change: 0 },
    orders: { value: 0, change: 0 },
    customers: { value: 0, change: 0 },
    refunds: { value: 0, change: 0 },
  },
  revenueByMonth: [],
  recentOrders: [],
  lowStock: [],
};

export default async function DashboardPage() {
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const [data, profile, activatedApps] = await Promise.all([
    fetchDashboard().catch((err) => { console.error("[dashboard] analytics fetch failed:", err); return EMPTY_DASHBOARD; }),
    getStoreProfile().catch(() => null),
    getActivatedApps().catch(() => []),
  ]);
  const currency = profile?.currency || DEFAULT_CURRENCY;

  return (
    <>
      <PageHeader title="Overview" description={`${today} · Here's how your store is doing this month.`} />
      <SetupWizardHost apps={activatedApps.map((app) => app.id)} />
      <DashboardContent data={data} currency={currency} />
    </>
  );
}
