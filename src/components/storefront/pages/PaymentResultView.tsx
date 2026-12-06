"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Check, Clock, RotateCcw, ShoppingBag } from "lucide-react";
import { formatDate, formatMoney } from "@/lib/storefront/format";
import type { Order } from "@/lib/storefront/types";
import { EmptyState, Spinner, StoreLink } from "../primitives";
import { useStoreHref, useStorefront } from "../store-context";
import { OrderSummaryCard } from "./CheckoutView";
import { CartSkeleton } from "./CartView";

type ResultStatus = "verifying" | "success" | "failed" | "pending" | "error";

function resolveStatus(queryStatus: string | null, order: Order | null | undefined): ResultStatus {
  if (order === undefined) return "verifying";
  if (!order) return "error";

  if (order.status === "confirmed" || order.status === "processing" || order.status === "shipped" || order.status === "delivered") {
    return "success";
  }
  if (order.status === "pending") return "pending";
  if (order.status === "cancelled") return "failed";

  if (queryStatus === "captured" || queryStatus === "success") return "success";
  if (queryStatus === "failed" || queryStatus === "error") return "failed";
  return "pending";
}

export function PaymentResultView() {
  const { api, customer, store } = useStorefront();
  const href = useStoreHref();
  const params = useSearchParams();
  const orderId = params.get("orderId");
  const queryStatus = params.get("status");
  const currency = store.profile.currency;

  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [pollCount, setPollCount] = useState(0);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function poll() {
      api.getOrder(orderId!).then((result) => {
        if (cancelled) return;
        setOrder(result);
        setPollCount((c) => c + 1);
        if (result?.status === "pending" && pollCount < 10) {
          timer = setTimeout(poll, 3000);
        }
      });
    }
    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, orderId]);

  if (!orderId) {
    return (
      <div className="sf-container py-10">
        <EmptyState
          icon={<ShoppingBag />}
          title="No order found"
          text="It looks like you arrived here without placing an order."
          action={<StoreLink href="/products" className="sf-btn sf-btn-primary">Continue shopping</StoreLink>}
        />
      </div>
    );
  }

  const status = resolveStatus(queryStatus, order);

  if (status === "verifying") {
    return (
      <div className="sf-container max-w-2xl! py-16 text-center">
        <Spinner className="mx-auto mb-4 size-8" />
        <h1 className="sf-heading sf-title sf-h2 mb-2">Confirming your payment…</h1>
        <p className="text-(--sf-muted)">Please wait while we verify your payment with the gateway. This usually takes a few seconds.</p>
      </div>
    );
  }

  if (status === "success" && order) {
    return (
      <div className="sf-container max-w-3xl! py-12 @5xl:py-16">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-(--sf-primary) text-(--sf-primary-text)">
            <Check className="size-8" strokeWidth={2.5} />
          </div>
          <p className="sf-eyebrow text-(--sf-muted)">Order {order.number}</p>
          <h1 className="sf-heading sf-title sf-h1 mt-2">Payment confirmed</h1>
          <p className="mx-auto mt-3 max-w-md text-(--sf-muted)">
            Thank you for your order! We'll let you know as soon as it ships.
          </p>
          <p className="mt-1 text-sm text-(--sf-muted)">Placed {formatDate(order.createdAt)}</p>
        </div>
        <OrderSummaryCard order={order} />
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <StoreLink href="/products" className="sf-btn sf-btn-primary">Continue shopping</StoreLink>
          {customer && <StoreLink href={`/account/orders/${order.id}`} className="sf-btn sf-btn-secondary">View order</StoreLink>}
        </div>
      </div>
    );
  }

  if (status === "pending" && order) {
    return (
      <div className="sf-container max-w-2xl! py-12 text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
          <Clock className="size-8" />
        </div>
        <h1 className="sf-heading sf-title sf-h2 mb-2">Payment is being processed</h1>
        <p className="mx-auto max-w-md text-(--sf-muted)">
          Your payment is still being confirmed by the gateway. This can take a minute or two. Your order total is{" "}
          <strong>{formatMoney(order.total, currency)}</strong>.
        </p>
        <p className="mt-4 text-sm text-(--sf-muted)">This page will update automatically. You can also check your order status later.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {customer && <StoreLink href={`/account/orders/${order.id}`} className="sf-btn sf-btn-secondary">View order</StoreLink>}
          <StoreLink href="/products" className="sf-btn sf-btn-secondary">Continue shopping</StoreLink>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="sf-container max-w-2xl! py-12 text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
          <AlertTriangle className="size-8" />
        </div>
        <h1 className="sf-heading sf-title sf-h2 mb-2">Payment failed</h1>
        <p className="mx-auto max-w-md text-(--sf-muted)">
          Your payment could not be completed. No money has been deducted from your account.
          {order ? ` Order ${order.number} is still pending — you can retry the payment.` : ""}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order && (
            <RetryPaymentButton orderId={order.id} />
          )}
          <StoreLink href="/products" className="sf-btn sf-btn-secondary">Continue shopping</StoreLink>
        </div>
      </div>
    );
  }

  return (
    <div className="sf-container max-w-2xl! py-12 text-center">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
        <AlertTriangle className="size-8" />
      </div>
      <h1 className="sf-heading sf-title sf-h2 mb-2">Something went wrong</h1>
      <p className="mx-auto max-w-md text-(--sf-muted)">
        We couldn't verify your payment. If money was deducted, it will be refunded automatically.
        Please check your order history or contact support.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {customer && <StoreLink href="/account/orders" className="sf-btn sf-btn-secondary">Your orders</StoreLink>}
        <StoreLink href="/products" className="sf-btn sf-btn-secondary">Continue shopping</StoreLink>
      </div>
    </div>
  );
}

function RetryPaymentButton({ orderId }: { orderId: string }) {
  const { api } = useStorefront();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function retry() {
    setPending(true);
    setError("");
    try {
      const initiation = await api.retryPayment(orderId);

      if (initiation.formAction && initiation.formFields) {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = initiation.formAction;
        form.style.display = "none";
        for (const [name, value] of Object.entries(initiation.formFields)) {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = value;
          form.appendChild(input);
        }
        document.body.appendChild(form);
        form.submit();
        return;
      }

      const url = initiation.redirectUrl ?? "";
      if (url) window.location.href = url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't retry the payment. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <button type="button" onClick={retry} disabled={pending} className="sf-btn sf-btn-primary inline-flex items-center gap-2">
        {pending ? <Spinner className="size-4" /> : <RotateCcw className="size-4" />}
        {pending ? "Redirecting…" : "Retry payment"}
      </button>
      {error && <p className="text-xs text-(--sf-sale)">{error}</p>}
    </div>
  );
}
