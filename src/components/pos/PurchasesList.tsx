"use client";

import type { PosPurchase } from "@/lib/api/pos/types";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function PurchasesList({ purchases }: { purchases: PosPurchase[] }) {
  if (purchases.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No purchases recorded yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Bill Ref</TableHead>
            <TableHead>Items</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchases.map((purchase) => (
            <TableRow key={purchase.id}>
              <TableCell>{new Date(purchase.date).toLocaleDateString()}</TableCell>
              <TableCell>{purchase.supplierId}</TableCell>
              <TableCell>{purchase.billReference ?? "-"}</TableCell>
              <TableCell>{purchase.items?.length ?? 0}</TableCell>
              <TableCell className="text-right">Rs. {Number(purchase.totalAmount).toFixed(2)}</TableCell>
              <TableCell>
                <Badge variant={purchase.paymentStatus === "paid" ? "default" : "secondary"}>
                  {purchase.paymentStatus}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
