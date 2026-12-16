"use client";

import { useState, useMemo, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Banknote, CreditCard, Wallet, Loader2, Gift, Star } from "lucide-react";
import type { CartItem, PaymentLine } from "./pos-types";
import { useFeatureToggle } from "@/hooks/use-feature-toggle";

const PAYMENT_METHODS = [
  { key: "cash", label: "Cash", icon: Banknote },
  { key: "card", label: "Card", icon: CreditCard },
  { key: "wallet", label: "Wallet", icon: Wallet },
  { key: "store_credit", label: "Store Credit", icon: Gift },
  { key: "loyalty", label: "Loyalty", icon: Star },
] as const;

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onSubmit: (payments: PaymentLine[], contactId?: string, isDue?: boolean) => Promise<void>;
  submitting: boolean;
  contactId?: string;
}

export function PaymentDialog({ open, onClose, items, onSubmit, submitting, contactId }: PaymentDialogProps) {
  const loyaltyEnabled = useFeatureToggle("loyalty_programme");
  const creditSalesEnabled = useFeatureToggle("credit_sales");
  const [creditSale, setCreditSale] = useState(false);
  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPrice - item.discountAmount, 0),
    [items],
  );

  const [payments, setPayments] = useState<PaymentLine[]>([{ method: "cash", amount: total }]);
  const methods = useMemo(
    () => PAYMENT_METHODS.filter((m) => m.key !== "loyalty" || loyaltyEnabled),
    [loyaltyEnabled],
  );

  useEffect(() => {
    if (!open) return;
    // Reset to a single cash line each time the dialog opens for a new total.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPayments([{ method: "cash", amount: total }]);
    setCreditSale(false);
  }, [open, total]);

  const paid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const remaining = total - paid;
  const change = paid > total ? paid - total : 0;

  function addPaymentMethod(method: string) {
    if (payments.some((p) => p.method === method)) return;
    setPayments((prev) => [...prev, { method, amount: Math.max(0, total - paid) }]);
  }

  function updatePayment(index: number, amount: number) {
    setPayments((prev) => prev.map((p, i) => (i === index ? { ...p, amount } : p)));
  }

  function removePayment(index: number) {
    setPayments((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    const onCredit = creditSale && Boolean(contactId);
    if (remaining > 0.01 && !onCredit) return;
    await onSubmit(payments, contactId, onCredit ? true : undefined);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Payment — Rs. {total.toFixed(2)}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            {methods.map(({ key, label, icon: Icon }) => (
              <Button
                key={key}
                variant={payments.some((p) => p.method === key) ? "default" : "outline"}
                size="sm"
                onClick={() => addPaymentMethod(key)}
              >
                <Icon className="size-4 mr-1" />
                {label}
              </Button>
            ))}
          </div>

          <div className="space-y-3">
            {payments.map((payment, index) => (
              <div key={payment.method} className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="w-16 justify-center capitalize">
                    {payment.method}
                  </Badge>
                  <Input
                    type="number"
                    value={payment.amount || ""}
                    onChange={(e) => updatePayment(index, parseFloat(e.target.value) || 0)}
                    className="flex-1"
                    min={0}
                    step={0.01}
                  />
                  {payments.length > 1 && (
                    <Button variant="ghost" size="sm" onClick={() => removePayment(index)}>
                      ✕
                    </Button>
                  )}
                </div>
                {payment.method === "cash" && (
                  <div className="flex gap-1 pl-18">
                    {[100, 500, 1000, 5000].map((amt) => (
                      <Button key={amt} variant="outline" size="sm" className="h-7 text-xs px-2" onClick={() => updatePayment(index, amt)}>
                        {amt}
                      </Button>
                    ))}
                    <Button variant="outline" size="sm" className="h-7 text-xs px-2" onClick={() => updatePayment(index, total)}>
                      Exact
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {creditSalesEnabled && contactId && (
            <Button
              type="button"
              variant={creditSale ? "default" : "outline"}
              size="sm"
              className="w-full"
              onClick={() => setCreditSale((v) => !v)}
            >
              {creditSale ? "Credit sale selected — balance goes on customer account" : "Sell on credit"}
            </Button>
          )}

          <div className="rounded-md bg-muted p-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Total</span>
              <span className="font-medium">Rs. {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid</span>
              <span className="font-medium">Rs. {paid.toFixed(2)}</span>
            </div>
            {remaining > 0.01 && (
              <div className="flex justify-between text-destructive">
                <span>Remaining</span>
                <span className="font-medium">Rs. {remaining.toFixed(2)}</span>
              </div>
            )}
            {change > 0 && (
              <div className="flex justify-between text-green-600 font-bold">
                <span>Change</span>
                <span>Rs. {change.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={(remaining > 0.01 && !(creditSale && Boolean(contactId))) || submitting}>
            {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
            Complete Sale
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
