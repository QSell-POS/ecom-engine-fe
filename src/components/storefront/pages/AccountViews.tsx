"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, ChevronRight, LogOut, MapPin, Package, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatDate, formatMoney } from "@/lib/storefront/format";
import { paymentMethodLabel } from "@/lib/api/order/types";
import type { Address, Customer, Order, OrderStatus, StoreReturn } from "@/lib/storefront/types";
import { cn } from "@/lib/utils";
import { EASE } from "../motion";
import { SfDrawer } from "../overlay";
import { Breadcrumbs, EmptyState, Spinner, StoreLink } from "../primitives";
import { useStoreHref, useStorefront } from "../store-context";
import { OrderSummaryCard } from "./CheckoutView";
import { OrderReturnsPanel } from "./OrderReturns";
import { AddressFields, formatAddress, readAddress } from "./forms";

const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  pending: { label: "Pending", tone: "bg-zinc-400" },
  confirmed: { label: "Confirmed", tone: "bg-sky-500" },
  processing: { label: "Processing", tone: "bg-amber-500" },
  shipped: { label: "Shipped", tone: "bg-indigo-500" },
  delivered: { label: "Delivered", tone: "bg-emerald-500" },
  cancelled: { label: "Cancelled", tone: "bg-zinc-400" },
  refunded: { label: "Refunded", tone: "bg-zinc-400" },
};

function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-(--sf-surface) px-2.5 py-1 text-xs font-medium">
      <span className={cn("size-1.5 rounded-full", STATUS[status].tone)} /> {STATUS[status].label}
    </span>
  );
}

const NAV = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/returns", label: "Returns" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/wishlist", label: "Wishlist" },
];

const RETURN_STATUS: Record<StoreReturn["status"], { label: string; tone: string; text: string }> = {
  requested: { label: "Requested", tone: "bg-amber-500", text: "We've got your request and will be in touch shortly." },
  approved: { label: "Approved", tone: "bg-sky-500", text: "Approved — please send the items back. We'll finish up once they arrive." },
  rejected: { label: "Declined", tone: "bg-zinc-400", text: "The store declined this request." },
  completed: { label: "Completed", tone: "bg-emerald-500", text: "All done." },
  cancelled: { label: "Cancelled", tone: "bg-zinc-400", text: "You cancelled this request." },
};

/** Signed-in area: redirects guests to sign in, then back here. */
function AccountShell({ title, children, crumbs = [] }: { title: string; children: (customer: Customer) => ReactNode; crumbs?: { label: string; href?: string }[] }) {
  const { api, customer, setCustomer } = useStorefront();
  const router = useRouter();
  const href = useStoreHref();
  const pathname = usePathname();
  const current = pathname.replace(href(""), "") || "/account";

  useEffect(() => {
    if (customer === null) router.replace(href(`/account/login?next=${encodeURIComponent(current)}`));
  }, [customer, router, href, current]);

  if (!customer) {
    return (
      <div className="sf-container flex justify-center py-24">
        <Spinner className="size-6 text-(--sf-muted)" />
      </div>
    );
  }

  return (
    <div className="sf-container py-8 @5xl:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Account", href: crumbs.length ? "/account" : undefined }, ...crumbs]} />
      <div className="mt-4 mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="sf-heading sf-h2">{title}</h1>
        <button
          type="button"
          onClick={async () => {
            await api.logout();
            setCustomer(null);
            toast.success("You've been signed out");
            router.push(href("/"));
          }}
          className="sf-btn sf-btn-ghost sf-btn-sm text-(--sf-muted)"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </div>
      <div className="grid gap-10 @4xl:grid-cols-[12rem_1fr] @5xl:gap-16">
        <nav aria-label="Account" className="sf-no-scrollbar -mx-1 flex gap-1 overflow-x-auto @4xl:flex-col">
          {NAV.map((item) => {
            const active = item.href === "/account" ? current === "/account" : current.startsWith(item.href);
            return (
              <StoreLink key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("rounded-(--sf-radius) px-3 py-2 text-sm whitespace-nowrap transition-colors", active ? "bg-(--sf-surface) font-medium" : "text-(--sf-muted) hover:text-(--sf-text)")}>
                {item.label}
              </StoreLink>
            );
          })}
        </nav>
        <motion.div key={current} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="min-w-0">
          {children(customer)}
        </motion.div>
      </div>
    </div>
  );
}

function useOrders() {
  const { api, customer } = useStorefront();
  const [orders, setOrders] = useState<Order[] | null>(null);
  useEffect(() => {
    if (!customer) return;
    let cancelled = false;
    api.listOrders().then((list) => !cancelled && setOrders(list));
    return () => {
      cancelled = true;
    };
  }, [api, customer]);
  return orders;
}

function OrderRow({ order }: { order: Order }) {
  const { store } = useStorefront();
  return (
    <StoreLink href={`/account/orders/${order.id}`} className="group/order flex flex-wrap items-center gap-x-6 gap-y-3 rounded-(--sf-radius) border border-(--sf-line) p-4 transition-colors hover:border-(--sf-text) @3xl:p-5">
      <div className="flex size-12 items-center justify-center rounded-(--sf-radius) bg-(--sf-surface)">
        <Package className="size-5 text-(--sf-muted)" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium">Order {order.number}</p>
        <p className="text-sm text-(--sf-muted)">
          {formatDate(order.createdAt)} · {order.lines.reduce((n, l) => n + l.quantity, 0)} items
        </p>
      </div>
      <StatusPill status={order.status} />
      <span className="w-20 text-right font-medium tabular-nums">{formatMoney(order.total, store.profile.currency)}</span>
      <ChevronRight className="size-4 text-(--sf-muted) transition-transform group-hover/order:translate-x-0.5" />
    </StoreLink>
  );
}

export function AccountOverview() {
  return (
    <AccountShell title="My account">
      {(customer) => <Overview customer={customer} />}
    </AccountShell>
  );
}

function Overview({ customer }: { customer: Customer }) {
  const { api } = useStorefront();
  const orders = useOrders();
  const [address, setAddress] = useState<Address | null | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    api.listAddresses().then((list) => !cancelled && setAddress(list.find((a) => a.isDefault) ?? list[0] ?? null));
    return () => {
      cancelled = true;
    };
  }, [api]);

  return (
    <div className="space-y-12">
      <div>
        <p className="sf-heading sf-h3">Hi, {customer.firstName || customer.email}</p>
        <p className="mt-1 text-sm text-(--sf-muted)">{customer.email}{customer.phone && ` · ${customer.phone}`}</p>
      </div>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent orders</h2>
          <StoreLink href="/account/orders" className="sf-link text-sm">View all</StoreLink>
        </div>
        {orders === null ? (
          <div className="h-20 animate-pulse rounded-(--sf-radius) bg-(--sf-soft)" />
        ) : orders.length === 0 ? (
          <p className="text-sm text-(--sf-muted)">No orders yet. <StoreLink href="/products" className="sf-link">Start shopping</StoreLink></p>
        ) : (
          <div className="space-y-3">{orders.slice(0, 2).map((order) => <OrderRow key={order.id} order={order} />)}</div>
        )}
      </section>
      <section className="space-y-4 @4xl:max-w-sm">
        <h2 className="text-lg font-medium">Default address</h2>
        {address === undefined ? (
          <div className="h-24 animate-pulse rounded-(--sf-radius) bg-(--sf-soft)" />
        ) : address ? (
          <div className="space-y-0.5 text-sm">
            {formatAddress(address).map((line) => <p key={line} className="first:font-medium">{line}</p>)}
          </div>
        ) : (
          <p className="text-sm text-(--sf-muted)">No saved address yet.</p>
        )}
        <StoreLink href="/account/addresses" className="sf-link text-sm">Manage addresses</StoreLink>
      </section>
    </div>
  );
}

export function OrdersView() {
  return (
    <AccountShell title="Orders" crumbs={[{ label: "Orders" }]}>
      {() => <OrdersList />}
    </AccountShell>
  );
}

function OrdersList() {
  const orders = useOrders();
  if (orders === null) return <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-(--sf-radius) bg-(--sf-soft)" />)}</div>;
  if (orders.length === 0) {
    return <EmptyState icon={<Package />} title="No orders yet" text="When you place an order, you'll be able to track it here." action={<StoreLink href="/products" className="sf-btn sf-btn-primary">Start shopping</StoreLink>} />;
  }
  return <div className="space-y-3">{orders.map((order) => <OrderRow key={order.id} order={order} />)}</div>;
}

const FLOW: OrderStatus[] = ["confirmed", "processing", "shipped", "delivered"];

export function OrderDetailView({ orderId }: { orderId: string }) {
  return (
    <AccountShell title="Order details" crumbs={[{ label: "Orders", href: "/account/orders" }, { label: "Details" }]}>
      {() => <OrderDetail orderId={orderId} />}
    </AccountShell>
  );
}

function OrderDetail({ orderId }: { orderId: string }) {
  const { api } = useStorefront();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [cancelling, setCancelling] = useState(false);
  useEffect(() => {
    let cancelled = false;
    api.getOrder(orderId).then((result) => !cancelled && setOrder(result));
    return () => {
      cancelled = true;
    };
  }, [api, orderId]);

  if (order === undefined) return <div className="h-64 animate-pulse rounded-(--sf-radius) bg-(--sf-soft)" />;
  if (order === null) return <EmptyState icon={<Package />} title="Order not found" text="This order doesn't exist or belongs to another account." action={<StoreLink href="/account/orders" className="sf-btn sf-btn-primary">Your orders</StoreLink>} />;

  const cancellable = order.status === "pending" || order.status === "confirmed";
  const reached = ["cancelled", "refunded"].includes(order.status) ? 0 : FLOW.indexOf(order.status);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="sf-heading sf-h3">Order {order.number}</p>
          <p className="text-sm text-(--sf-muted)">Placed {formatDate(order.createdAt)} · {paymentMethodLabel(order.paymentMethod)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusPill status={order.status} />
          {cancellable && (
            <button
              type="button"
              disabled={cancelling}
              onClick={async () => {
                setCancelling(true);
                try {
                  setOrder(await api.cancelOrder(order.id));
                  toast.success("Order cancelled");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Couldn't cancel this order.");
                } finally {
                  setCancelling(false);
                }
              }}
              className="sf-btn sf-btn-ghost sf-btn-sm text-(--sf-muted)"
            >
              {cancelling && <Spinner />} Cancel order
            </button>
          )}
        </div>
      </div>

      {!["cancelled", "refunded"].includes(order.status) && (
        <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
          {FLOW.map((status, i) => {
            const done = i <= reached;
            return (
              <li key={status} className="space-y-2.5">
                <div className="h-1 overflow-hidden rounded-full bg-(--sf-soft)">
                  <motion.div className="h-full bg-(--sf-primary)" initial={{ width: 0 }} animate={{ width: done ? "100%" : 0 }} transition={{ duration: 0.6, delay: i * 0.15, ease: EASE }} />
                </div>
                <div className="flex items-start gap-1.5 text-xs @3xl:text-sm">
                  {done && <Check className="mt-0.5 size-3.5 shrink-0" />}
                  <p className={cn("font-medium", !done && "text-(--sf-muted)")}>{STATUS[status].label}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <OrderSummaryCard order={order} />

      <OrderReturnsPanel order={order} />
    </div>
  );
}

export function ReturnsView() {
  return (
    <AccountShell title="Returns & exchanges" crumbs={[{ label: "Returns & exchanges" }]}>
      {() => <ReturnsList />}
    </AccountShell>
  );
}

function ReturnsList() {
  const { api } = useStorefront();
  const orders = useOrders();
  const [entries, setEntries] = useState<{ order: Order; returns: StoreReturn[] }[] | null>(null);

  useEffect(() => {
    if (!orders) return;
    const relevant = orders.filter((o) => o.status === "delivered" || o.status === "refunded");
    if (relevant.length === 0) {
      setEntries([]);
      return;
    }
    let cancelled = false;
    Promise.all(
      relevant.map((order) =>
        api
          .getOrderReturns(order.id)
          .then((data) => ({ order, returns: data.returns }))
          .catch(() => ({ order, returns: [] as StoreReturn[] })),
      ),
    ).then((results) => {
      if (!cancelled) setEntries(results.filter((r) => r.returns.length > 0));
    });
    return () => {
      cancelled = true;
    };
  }, [api, orders]);

  if (orders === null || entries === null) {
    return <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-(--sf-radius) bg-(--sf-soft)" />)}</div>;
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<RotateCcw />}
        title="No returns yet"
        text="Your return and exchange requests will appear here once you've submitted one."
        action={<StoreLink href="/account/orders" className="sf-btn sf-btn-primary">View your orders</StoreLink>}
      />
    );
  }

  return (
    <div className="space-y-8">
      {entries.map(({ order, returns }) => (
        <section key={order.id} className="space-y-3">
          <p className="text-sm text-(--sf-muted)">
            Order{" "}
            <StoreLink href={`/account/orders/${order.id}`} className="sf-link font-medium">
              {order.number}
            </StoreLink>{" "}
            · {formatDate(order.createdAt)}
          </p>
          <ul className="space-y-3">
            {returns.map((rma) => {
              const status = RETURN_STATUS[rma.status];
              return (
                <li key={rma.id} className="space-y-2 rounded-(--sf-radius) border border-(--sf-line) p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {rma.number} · {rma.type === "exchange" ? "Exchange" : "Return & refund"}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <span className={cn("size-1.5 rounded-full", status.tone)} /> {status.label}
                    </span>
                  </div>
                  <ul className="text-(--sf-muted)">
                    {rma.lines.map((line) => (
                      <li key={line.orderLineId}>
                        {line.quantity} × {line.name}
                        {rma.type === "exchange" && line.replacementName && line.replacementName !== line.name && ` → ${line.replacementName}`}
                      </li>
                    ))}
                  </ul>
                  <p className="text-(--sf-muted)">
                    {status.text}
                    {rma.status === "completed" && rma.refundAmount > 0 && ` ${formatMoney(rma.refundAmount)} refunded.`}
                    {rma.status === "completed" && rma.amountDue > 0 && ` ${formatMoney(rma.amountDue)} due for the replacement.`}
                  </p>
                  {rma.storeNote && <p className="whitespace-pre-line">Store: {rma.storeNote}</p>}
                  <p className="text-xs text-(--sf-muted)">{formatDate(rma.createdAt)}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function AddressesView() {
  return (
    <AccountShell title="Addresses" crumbs={[{ label: "Addresses" }]}>
      {() => <AddressBook />}
    </AccountShell>
  );
}

function AddressBook() {
  const { api } = useStorefront();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.listAddresses().then((list) => !cancelled && setAddresses(list));
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function run(action: () => Promise<Address[]>, success: string) {
    setPending(true);
    try {
      setAddresses(await action());
      toast.success(success);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = readAddress(form, "addr-");
    const id = editing && editing !== "new" ? editing.id : undefined;
    void run(() => api.saveAddress({ ...input, id, isDefault: form.get("isDefault") === "on" }), id ? "Address updated" : "Address added");
  }

  if (addresses === null) return <div className="grid gap-4 @3xl:grid-cols-2">{[0, 1].map((i) => <div key={i} className="h-40 animate-pulse rounded-(--sf-radius) bg-(--sf-soft)" />)}</div>;

  return (
    <>
      <div className="grid gap-4 @3xl:grid-cols-2">
        {addresses.map((address) => (
          <div key={address.id} className="flex flex-col rounded-(--sf-radius) border border-(--sf-line) p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-(--sf-muted) uppercase tracking-wide">
                <MapPin className="size-4" /> {address.label}
              </span>
              {address.isDefault && <span className="rounded-full bg-(--sf-surface) px-2.5 py-0.5 text-xs font-medium">Default</span>}
            </div>
            <div className="flex-1 space-y-0.5 text-sm">
              {formatAddress(address).map((line) => <p key={line} className="first:font-medium">{line}</p>)}
              {address.phone && <p className="text-(--sf-muted)">{address.phone}</p>}
            </div>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-(--sf-line) pt-4 text-sm">
              <button type="button" onClick={() => setEditing(address)} className="flex items-center gap-1.5 hover:opacity-70"><Pencil className="size-3.5" /> Edit</button>
              {!address.isDefault && (
                <button type="button" onClick={() => run(() => api.saveAddress({ ...address, isDefault: true }), "Default address updated")} className="hover:opacity-70">
                  Set as default
                </button>
              )}
              <button type="button" onClick={() => run(() => api.deleteAddress(address.id), "Address removed")} className="flex items-center gap-1.5 text-(--sf-muted) hover:text-(--sf-sale)"><Trash2 className="size-3.5" /> Remove</button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setEditing("new")} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-(--sf-radius) border border-dashed border-(--sf-line) text-sm text-(--sf-muted) transition-colors hover:border-(--sf-text) hover:text-(--sf-text)">
          <Plus className="size-5" /> Add a new address
        </button>
      </div>

      <SfDrawer open={editing !== null} onOpenChange={(open) => !open && setEditing(null)} title={editing === "new" ? "New address" : "Edit address"} description="Address details">
        {editing !== null && (
          <form onSubmit={submit} className="space-y-5 p-5">
            <AddressFields prefix="addr-" defaults={editing === "new" ? undefined : editing} className="@xl:grid-cols-1" />
            <label className="flex items-center gap-2.5 text-sm">
              <input type="checkbox" name="isDefault" defaultChecked={editing !== "new" && editing.isDefault} className="size-4 accent-(--sf-primary)" /> Use as my default address
            </label>
            <button type="submit" disabled={pending} className="sf-btn sf-btn-primary sf-btn-block">
              {pending && <Spinner />} Save address
            </button>
          </form>
        )}
      </SfDrawer>
    </>
  );
}
