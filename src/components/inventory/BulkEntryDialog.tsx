"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackagePlus, Scale, Search, Trash2, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { adjustStockBulkAction, receiveStockBulkAction } from "@/lib/api/inventory/action";
import { ADJUSTMENT_TYPES, TRANSACTION_TYPE_LABELS, itemName, type InventoryItem } from "@/lib/api/inventory/types";

export type BulkEntryMode = "receive" | "adjust";

type EntryRow = {
  item: InventoryItem;
  quantity: string;
  costPrice: string;
};

function ProductSearch({
  all,
  added,
  onAdd,
}: {
  all: InventoryItem[];
  added: Set<string>;
  onAdd: (item: InventoryItem) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const results = q
    ? all.filter(
        (item) =>
          !added.has(item.productId) &&
          (itemName(item).toLowerCase().includes(q) ||
            (item.product?.sku ?? "").toLowerCase().includes(q)),
      )
    : [];

  function pick(item: InventoryItem) {
    onAdd(item);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search by name or SKU…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(e.target.value.trim().length > 0);
          }}
          onFocus={() => query.trim() && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          className="pl-9"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => { setQuery(""); setOpen(false); inputRef.current?.focus(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md">
          {results.length === 0 ? (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">
              {all.filter((i) => !added.has(i.productId)).length === 0
                ? "All products added."
                : "No products match."}
            </p>
          ) : (
            <ul className="max-h-52 overflow-y-auto py-1">
              {results.map((item) => (
                <li key={item.productId}>
                  <button
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); pick(item); }}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                  >
                    <span className="flex-1 font-medium">{itemName(item)}</span>
                    {item.product?.sku && (
                      <span className="font-mono text-xs text-muted-foreground">{item.product.sku}</span>
                    )}
                    <span className="text-xs text-muted-foreground">on hand: {item.quantityOnHand}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function BulkEntryDialog({
  items,
  mode,
  open,
  onOpenChange,
}: {
  items: InventoryItem[];
  mode: BulkEntryMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [rows, setRows] = useState<EntryRow[]>([]);
  const [adjustType, setAdjustType] = useState<(typeof ADJUSTMENT_TYPES)[number]>("adjustment_in");
  const [adjustNote, setAdjustNote] = useState("");

  const addedIds = new Set(rows.map((r) => r.item.productId));

  function addItem(item: InventoryItem) {
    setRows((prev) => [...prev, { item, quantity: "1", costPrice: "" }]);
  }

  function removeRow(productId: string) {
    setRows((prev) => prev.filter((r) => r.item.productId !== productId));
  }

  function updateRow(productId: string, field: "quantity" | "costPrice", value: string) {
    setRows((prev) => prev.map((r) => r.item.productId === productId ? { ...r, [field]: value } : r));
  }

  function handleClose() {
    if (isPending) return;
    setRows([]);
    setServerError(null);
    setAdjustType("adjustment_in");
    setAdjustNote("");
    onOpenChange(false);
  }

  function handleReceiveSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const payload = rows.map((r) => ({
      productId: r.item.productId,
      quantity: r.quantity,
      costPrice: r.costPrice,
      sellingPrice: "",
      batchNumber: "",
      purchaseReferenceId: "",
      note: "",
    }));
    startTransition(async () => {
      const result = await receiveStockBulkAction({ items: payload });
      if (!result?.data) {
        setServerError(result?.serverError ?? "Some items could not be received. Check quantities and costs.");
        return;
      }
      toast.success(`Stock received for ${rows.length} product${rows.length !== 1 ? "s" : ""}`);
      handleClose();
      router.refresh();
    });
  }

  function handleAdjustSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const payload = rows.map((r) => ({ productId: r.item.productId, quantity: r.quantity }));
    startTransition(async () => {
      const result = await adjustStockBulkAction({ type: adjustType, note: adjustNote || undefined, items: payload });
      if (!result?.data) {
        setServerError(result?.serverError ?? "Some adjustments were rejected. Check the quantities and try again.");
        return;
      }
      toast.success(`Stock adjusted for ${rows.length} product${rows.length !== 1 ? "s" : ""}`);
      handleClose();
      router.refresh();
    });
  }

  const isReceive = mode === "receive";
  const icon = isReceive ? PackagePlus : Scale;
  const Icon = icon;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-2xl">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Icon className="size-5" />
            {isReceive ? "Receive stock" : "Adjust stock"}
          </DialogTitle>
          <DialogDescription>
            Search for products and add them to the list, then set quantities and submit.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <form
            id="bulk-entry-form"
            onSubmit={isReceive ? handleReceiveSubmit : handleAdjustSubmit}
            noValidate
            className="space-y-4"
          >
            {!isReceive && (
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
                  <Label>
                    Note{" "}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    value={adjustNote}
                    onChange={(e) => setAdjustNote(e.target.value)}
                    placeholder="e.g. annual count"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Add product</Label>
              <ProductSearch all={items} added={addedIds} onAdd={addItem} />
            </div>

            {rows.length > 0 && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-2 pr-3 font-medium">Product</th>
                    <th className="pb-2 pr-2 w-28 font-medium">
                      {!isReceive && adjustType === "stock_count" ? "Counted total" : "Quantity"}
                    </th>
                    {isReceive && <th className="pb-2 pr-2 w-32 font-medium">Unit cost</th>}
                    <th className="pb-2 w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((row) => (
                    <tr key={row.item.productId}>
                      <td className="py-2 pr-3">
                        <span className="font-medium">{itemName(row.item)}</span>
                        {row.item.product?.sku && (
                          <span className="ml-2 font-mono text-xs text-muted-foreground">
                            {row.item.product.sku}
                          </span>
                        )}
                        {!isReceive && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            on hand: {row.item.quantityOnHand}
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-2">
                        <Input
                          type="number"
                          min={0}
                          step="1"
                          value={row.quantity}
                          onChange={(e) => updateRow(row.item.productId, "quantity", e.target.value)}
                          className="h-8 w-24"
                          required
                        />
                      </td>
                      {isReceive && (
                        <td className="py-2 pr-2">
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            placeholder="0.00"
                            value={row.costPrice}
                            onChange={(e) => updateRow(row.item.productId, "costPrice", e.target.value)}
                            className="h-8 w-28"
                            required
                          />
                        </td>
                      )}
                      <td className="py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeRow(row.item.productId)}
                          aria-label={`Remove ${itemName(row.item)}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {rows.length === 0 && (
              <p className="rounded-md border border-dashed py-6 text-center text-sm text-muted-foreground">
                Search above to add products.
              </p>
            )}
          </form>
        </div>

        {serverError && (
          <Alert variant="destructive" className="shrink-0">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <DialogFooter className="shrink-0 border-t pt-4">
          <Button variant="outline" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="bulk-entry-form" disabled={isPending || rows.length === 0}>
            {isPending && <Spinner />}
            {isReceive
              ? `Receive ${rows.length || ""} product${rows.length !== 1 ? "s" : ""}`
              : `Adjust ${rows.length || ""} product${rows.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
