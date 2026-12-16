"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import type { PosSale } from "@/lib/api/pos/types";

interface ReceiptProps {
  sale: PosSale;
  businessName: string;
  showReprint?: boolean;
  /** Called once per print so the sale's print count can be recorded before the dialog opens. */
  onBeforePrint?: () => Promise<void> | void;
}

/** Printable receipt built from immutable order-item and payment snapshots. */
export function Receipt({ sale, businessName, showReprint, onBeforePrint }: ReceiptProps) {
  const items = sale.items ?? [];
  const payments = sale.payments ?? [];
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice) - Number(item.discountAmount ?? 0),
    0,
  );
  const total =
    Number(sale.taxableAmount) + Number(sale.vatAmount) + Number(sale.exemptAmount) + Number(sale.zeroRatedAmount);

  async function handlePrint() {
    try {
      await onBeforePrint?.();
    } finally {
      window.print();
    }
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
          {sale.voidedAt && <p className="font-bold">*** VOIDED ***</p>}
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
            {items.map((item) => {
              const lineTotal = Number(item.quantity) * Number(item.unitPrice) - Number(item.discountAmount ?? 0);
              const attributeText = item.attributes
                ? Object.entries(item.attributes)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(", ")
                : "";
              return (
                <tr key={item.id} className="align-top">
                  <td className="py-1 max-w-[150px]">
                    <div className="font-medium break-words">{item.productName}</div>
                    {item.variantName && <div className="text-muted-foreground">{item.variantName}</div>}
                    {attributeText && !item.variantName && (
                      <div className="text-muted-foreground">{attributeText}</div>
                    )}
                    <div className="text-[10px] text-muted-foreground">
                      {item.productSku && <span>SKU: {item.productSku}</span>}
                      {item.productBarcode && <span className="ml-1">Barcode: {item.productBarcode}</span>}
                    </div>
                  </td>
                  <td className="text-center">{Number(item.quantity)}</td>
                  <td className="text-right">{Number(item.unitPrice).toFixed(2)}</td>
                  <td className="text-right">{lineTotal.toFixed(2)}</td>
                </tr>
              );
            })}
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
          {payments.length === 0 && <p className="text-muted-foreground">Unpaid / on account</p>}
          {payments.map((p) => (
            <div key={p.id} className="flex justify-between">
              <span className="capitalize">{p.method.replace(/_/g, " ")}</span>
              <span>Rs. {Number(p.amount).toFixed(2)}</span>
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
