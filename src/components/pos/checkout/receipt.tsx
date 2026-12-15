"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import type { PosSale } from "@/lib/api/pos/types";
import type { PaymentLine } from "../pos-types";

interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface ReceiptProps {
  sale: PosSale;
  items: ReceiptItem[];
  payments: PaymentLine[];
  businessName: string;
  showReprint?: boolean;
}

export function Receipt({ sale, items, payments, businessName, showReprint }: ReceiptProps) {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const total = Number(sale.taxableAmount) + Number(sale.vatAmount) + Number(sale.exemptAmount) + Number(sale.zeroRatedAmount);

  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end print:hidden">
        <Button size="sm" onClick={handlePrint}>
          <Printer className="size-4 mr-2" />
          Print
        </Button>
      </div>

      <div className="max-w-sm mx-auto border rounded-lg p-6 font-mono text-sm relative print:border-0 print:max-w-none">
        {showReprint && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-6xl font-bold text-muted-foreground/10 rotate-[-30deg] select-none">
              COPY
            </span>
          </div>
        )}

        <div className="text-center space-y-1 mb-4">
          <p className="font-bold text-base">{businessName}</p>
          {sale.billNumber && <p>Bill #: {sale.billNumber}</p>}
          <p>{new Date(sale.createdAt).toLocaleString()}</p>
          {sale.buyerName && <p>Customer: {sale.buyerName}</p>}
          {sale.buyerPan && <p>PAN: {sale.buyerPan}</p>}
        </div>

        <div className="border-t border-dashed my-3" />

        <table className="w-full text-xs">
          <thead>
            <tr className="border-b">
              <th className="text-left pb-1">Item</th>
              <th className="text-center pb-1">Qty</th>
              <th className="text-right pb-1">Rate</th>
              <th className="text-right pb-1">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i}>
                <td className="py-0.5 max-w-[120px] truncate">{item.name}</td>
                <td className="text-center">{item.quantity}</td>
                <td className="text-right">{item.unitPrice.toFixed(2)}</td>
                <td className="text-right">{item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t border-dashed my-3" />

        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>Rs. {subtotal.toFixed(2)}</span>
          </div>
          {Number(sale.vatAmount) > 0 && (
            <div className="flex justify-between">
              <span>VAT (13%)</span>
              <span>Rs. {Number(sale.vatAmount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-sm">
            <span>Total</span>
            <span>Rs. {total.toFixed(2)}</span>
          </div>
        </div>

        <div className="border-t border-dashed my-3" />

        <div className="space-y-1 text-xs">
          <p className="font-medium">Payment</p>
          {payments.map((p, i) => (
            <div key={i} className="flex justify-between">
              <span className="capitalize">{p.method.replace(/_/g, " ")}</span>
              <span>Rs. {p.amount.toFixed(2)}</span>
            </div>
          ))}
        </div>

        {sale.billNumber && (
          <>
            <div className="border-t border-dashed my-3" />
            <div className="text-center text-xs space-y-1">
              <p className="font-mono tracking-widest text-lg">{sale.billNumber}</p>
              <p className="text-muted-foreground">Scan to verify</p>
            </div>
          </>
        )}

        <div className="border-t border-dashed my-3" />
        <p className="text-center text-xs text-muted-foreground">Thank you for your business!</p>
      </div>
    </div>
  );
}
