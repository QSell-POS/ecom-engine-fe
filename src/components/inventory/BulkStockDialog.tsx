"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { adjustStockBulkAction, receiveStockBulkAction } from "@/lib/api/inventory/action";
import { ADJUSTMENT_TYPES, TRANSACTION_TYPE_LABELS, itemName, type InventoryItem } from "@/lib/api/inventory/types";

export type BulkStockMode = "receive" | "adjust";

type ReceiveRow = { quantity: string; costPrice: string };
type AdjustRow = { quantity: string };

export function BulkStockDialog({
  items,
  mode,
  open,
  onOpenChange,
}: {
  items: InventoryItem[];
  mode: BulkStockMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const [adjustType, setAdjustType] = useState<(typeof ADJUSTMENT_TYPES)[number]>("adjustment_in");
  const [adjustNote, setAdjustNote] = useState("");

  const [receiveRows, setReceiveRows] = useState<Record<string, ReceiveRow>>(() =>
    Object.fromEntries(items.map((item) => [item.productId, { quantity: "1", costPrice: "" }])),
  );
  const [adjustRows, setAdjustRows] = useState<Record<string, AdjustRow>>(() =>
    Object.fromEntries(items.map((item) => [item.productId, { quantity: "1" }])),
  );

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    if (!next) setServerError(null);
    onOpenChange(next);
  }

  function handleReceiveSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const rows = items.map((item) => {
      const row = receiveRows[item.productId] ?? { quantity: "1", costPrice: "" };
      return { productId: item.productId, quantity: row.quantity, costPrice: row.costPrice, sellingPrice: "", batchNumber: "", purchaseReferenceId: "", note: "" };
    });

    startTransition(async () => {
      const result = await receiveStockBulkAction({ items: rows });
      if (!result?.data) {
        setServerError(result?.serverError ?? "Some items could not be received. Check quantities and costs.");
        return;
      }
      toast.success(`Stock received for ${items.length} product${items.length !== 1 ? "s" : ""}`);
      handleOpenChange(false);
      router.refresh();
    });
  }

  function handleAdjustSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const rows = items.map((item) => {
      const row = adjustRows[item.productId] ?? { quantity: "1" };
      return { productId: item.productId, quantity: row.quantity };
    });

    startTransition(async () => {
      const result = await adjustStockBulkAction({ type: adjustType, note: adjustNote || undefined, items: rows });
      if (!result?.data) {
        setServerError(result?.serverError ?? "Some adjustments were rejected. Check the quantities and try again.");
        return;
      }
      toast.success(`Stock adjusted for ${items.length} product${items.length !== 1 ? "s" : ""}`);
      handleOpenChange(false);
      router.refresh();
    });
  }

  const isReceive = mode === "receive";
  const title = isReceive ? `Receive stock — ${items.length} products` : `Adjust stock — ${items.length} products`;
  const description = isReceive
    ? "Enter the quantity and cost price for each product."
    : "Choose a reason and enter the quantity for each product.";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-2xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {isReceive ? (
            <form id="bulk-stock-form" onSubmit={handleReceiveSubmit} noValidate>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-2 pr-3 font-medium">Product</th>
                    <th className="pb-2 pr-3 w-28 font-medium">Quantity</th>
                    <th className="pb-2 w-32 font-medium">Unit cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((item) => {
                    const row = receiveRows[item.productId] ?? { quantity: "1", costPrice: "" };
                    return (
                      <tr key={item.productId}>
                        <td className="py-2 pr-3">
                          <span className="font-medium">{itemName(item)}</span>
                          {item.product?.sku && <span className="ml-2 font-mono text-xs text-muted-foreground">{item.product.sku}</span>}
                        </td>
                        <td className="py-2 pr-3">
                          <Input
                            type="number"
                            min={1}
                            step="1"
                            value={row.quantity}
                            onChange={(e) => setReceiveRows((prev) => ({ ...prev, [item.productId]: { ...row, quantity: e.target.value } }))}
                            className="h-8 w-24"
                            required
                          />
                        </td>
                        <td className="py-2">
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            placeholder="0.00"
                            value={row.costPrice}
                            onChange={(e) => setReceiveRows((prev) => ({ ...prev, [item.productId]: { ...row, costPrice: e.target.value } }))}
                            className="h-8 w-28"
                            required
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </form>
          ) : (
            <form id="bulk-stock-form" onSubmit={handleAdjustSubmit} noValidate className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1 space-y-1.5">
                  <Label>Reason</Label>
                  <Select value={adjustType} onValueChange={(v) => setAdjustType(v as typeof adjustType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ADJUSTMENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {TRANSACTION_TYPE_LABELS[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-1.5">
                  <Label>Note <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Input
                    value={adjustNote}
                    onChange={(e) => setAdjustNote(e.target.value)}
                    placeholder="e.g. annual count"
                  />
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-2 pr-3 font-medium">Product</th>
                    <th className="pb-2 w-32 font-medium">
                      {adjustType === "stock_count" ? "Counted total" : "Units"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((item) => {
                    const row = adjustRows[item.productId] ?? { quantity: "1" };
                    return (
                      <tr key={item.productId}>
                        <td className="py-2 pr-3">
                          <span className="font-medium">{itemName(item)}</span>
                          {item.product?.sku && <span className="ml-2 font-mono text-xs text-muted-foreground">{item.product.sku}</span>}
                          <span className="ml-2 text-xs text-muted-foreground">on hand: {item.quantityOnHand}</span>
                        </td>
                        <td className="py-2">
                          <Input
                            type="number"
                            min={0}
                            step="1"
                            value={row.quantity}
                            onChange={(e) => setAdjustRows((prev) => ({ ...prev, [item.productId]: { quantity: e.target.value } }))}
                            className="h-8 w-28"
                            required
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </form>
          )}
        </div>

        {serverError && (
          <Alert variant="destructive" className="shrink-0">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <DialogFooter className="shrink-0 border-t pt-4">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="bulk-stock-form" disabled={isPending}>
            {isPending && <Spinner />}
            {isReceive ? `Receive ${items.length} products` : `Adjust ${items.length} products`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
