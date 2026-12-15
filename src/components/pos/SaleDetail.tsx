"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import type { PosSale } from "@/lib/api/pos/types";
import { voidSaleAction } from "@/lib/api/pos/action";

interface SaleDetailProps {
  sale: PosSale;
}

export function SaleDetail({ sale: initialSale }: SaleDetailProps) {
  const router = useRouter();
  const [sale, setSale] = useState(initialSale);
  const [voiding, setVoiding] = useState(false);

  const total = Number(sale.taxableAmount) + Number(sale.vatAmount) + Number(sale.exemptAmount) + Number(sale.zeroRatedAmount);
  const isVoided = !!sale.voidedAt;

  async function handleVoid() {
    if (!confirm("Are you sure you want to void this sale? This cannot be undone.")) return;
    setVoiding(true);
    try {
      const result = await voidSaleAction({ id: sale.id });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success("Sale voided");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? "Failed to void sale");
    } finally {
      setVoiding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Bill Number</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">{sale.billNumber ?? "-"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">Rs. {total.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={isVoided ? "destructive" : "default"}>
              {isVoided ? "Voided" : "Completed"}
            </Badge>
            <Badge variant={sale.irdSyncStatus === "synced" ? "default" : "outline"} className="ml-2">
              IRD: {sale.irdSyncStatus}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Date</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{new Date(sale.createdAt).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {sale.items && sale.items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit Price</TableHead>
                  <TableHead className="text-right">Discount</TableHead>
                  <TableHead className="text-right">Line Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sale.items.map((item: any, i: number) => {
                  const lineTotal = Number(item.quantity) * Number(item.unitPrice) - Number(item.discountAmount || 0);
                  return (
                    <TableRow key={item.id ?? i}>
                      <TableCell className="font-medium">{item.productName ?? item.productId}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">Rs. {Number(item.unitPrice).toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        {Number(item.discountAmount || 0) > 0 ? `Rs. ${Number(item.discountAmount).toFixed(2)}` : "-"}
                      </TableCell>
                      <TableCell className="text-right font-medium">Rs. {lineTotal.toFixed(2)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {sale.payments && sale.payments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {sale.payments.map((p: any, i: number) => (
              <div key={i} className="flex justify-between">
                <span className="capitalize">{p.method?.replace(/_/g, " ") ?? "Payment"}</span>
                <span className="font-medium">Rs. {Number(p.amount).toFixed(2)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tax Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Taxable Amount</span>
            <span>Rs. {Number(sale.taxableAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>VAT Amount</span>
            <span>Rs. {Number(sale.vatAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Exempt Amount</span>
            <span>Rs. {Number(sale.exemptAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Zero-rated Amount</span>
            <span>Rs. {Number(sale.zeroRatedAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold border-t pt-2">
            <span>Grand Total</span>
            <span>Rs. {total.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      {sale.buyerName && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Customer</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <p>{sale.buyerName}</p>
            {sale.buyerPan && <p className="text-muted-foreground">PAN: {sale.buyerPan}</p>}
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="size-4 mr-2" /> Print Receipt
        </Button>
        {!isVoided && (
          <Button variant="destructive" onClick={handleVoid} disabled={voiding}>
            {voiding && <Loader2 className="size-4 mr-2 animate-spin" />}
            Void Sale
          </Button>
        )}
      </div>
    </div>
  );
}
