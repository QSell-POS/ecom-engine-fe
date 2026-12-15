"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CartItem } from "./pos-types";

interface OrderSummaryProps {
  items: CartItem[];
}

export function OrderSummary({ items }: OrderSummaryProps) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discount = items.reduce((sum, item) => sum + item.discountAmount, 0);
  const taxableAmount = subtotal - discount;
  const vatAmount = items.reduce((sum, item) => {
    const lineTotal = item.quantity * item.unitPrice - item.discountAmount;
    return sum + lineTotal * (item.taxRate / (100 + item.taxRate));
  }, 0);
  const total = subtotal - discount;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>Rs. {subtotal.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount</span>
            <span>-Rs. {discount.toFixed(2)}</span>
          </div>
        )}
        {vatAmount > 0 && (
          <div className="flex justify-between text-muted-foreground">
            <span>VAT (incl.)</span>
            <span>Rs. {vatAmount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-lg border-t pt-2">
          <span>Total</span>
          <span>Rs. {total.toFixed(2)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
