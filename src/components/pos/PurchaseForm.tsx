"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/api/product/types";
import { createPosPurchaseAction } from "@/lib/api/pos/action";

interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
}

interface PurchaseFormProps {
  products: Product[];
}

export function PurchaseForm({ products }: PurchaseFormProps) {
  const router = useRouter();
  const [supplierId, setSupplierId] = useState("");
  const [billReference, setBillReference] = useState("");
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const filtered = searchQuery
    ? products.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku?.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 10)
    : [];

  function addItem(product: Product) {
    if (items.some((i) => i.productId === product.id)) return;
    setItems((prev) => [
      ...prev,
      {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        costPrice: 0,
        sellingPrice: Number(product.sellingPrice),
      },
    ]);
    setSearchQuery("");
  }

  function updateItem(index: number, updates: Partial<PurchaseItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...updates } : item)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const total = items.reduce((sum, item) => sum + item.quantity * item.costPrice, 0);

  async function handleSubmit() {
    if (!supplierId || items.length === 0) {
      toast.error("Supplier and at least one item required");
      return;
    }
    setSubmitting(true);
    try {
      const result = await createPosPurchaseAction({
        data: {
          supplierId,
          billReference: billReference || undefined,
          totalAmount: total,
          paymentStatus: "unpaid",
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            costPrice: item.costPrice,
            sellingPrice: item.sellingPrice,
          })),
        },
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success("Purchase recorded");
      router.push("/purchases");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? "Failed to create purchase");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Purchase Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Supplier ID</Label>
              <Input value={supplierId} onChange={(e) => setSupplierId(e.target.value)} placeholder="Enter supplier ID..." />
            </div>
            <div className="space-y-2">
              <Label>Bill Reference</Label>
              <Input value={billReference} onChange={(e) => setBillReference(e.target.value)} placeholder="Optional..." />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Input
              placeholder="Search products to add..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {filtered.length > 0 && (
              <div className="absolute z-50 mt-1 w-full border rounded-md bg-popover shadow-lg max-h-48 overflow-auto">
                {filtered.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="flex w-full items-center justify-between px-3 py-2 hover:bg-accent text-left text-sm"
                    onClick={() => addItem(p)}
                  >
                    <span>{p.name}</span>
                    <span className="text-muted-foreground">{p.sku}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={item.productId} className="flex items-center gap-2 border rounded-md p-2">
                  <span className="flex-1 text-sm font-medium truncate">{item.productName}</span>
                  <Input
                    type="number"
                    value={item.quantity || ""}
                    onChange={(e) => updateItem(index, { quantity: parseInt(e.target.value) || 0 })}
                    className="w-20 h-8 text-sm"
                    placeholder="Qty"
                    min={1}
                  />
                  <Input
                    type="number"
                    value={item.costPrice || ""}
                    onChange={(e) => updateItem(index, { costPrice: parseFloat(e.target.value) || 0 })}
                    className="w-28 h-8 text-sm"
                    placeholder="Cost"
                    min={0}
                    step={0.01}
                  />
                  <span className="text-sm w-24 text-right">
                    Rs. {(item.quantity * item.costPrice).toFixed(2)}
                  </span>
                  <Button variant="ghost" size="icon" className="size-7" onClick={() => removeItem(index)}>
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              ))}
              <div className="flex justify-end pt-2 border-t">
                <span className="font-bold">Total: Rs. {total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={submitting || items.length === 0}>
          {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
          Record Purchase
        </Button>
      </div>
    </div>
  );
}
