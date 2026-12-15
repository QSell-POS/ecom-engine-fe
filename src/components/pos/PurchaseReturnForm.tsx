"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { PosPurchase, PosPurchaseItem } from "@/lib/api/pos/types";
import { processPurchaseReturnAction } from "@/lib/api/pos/action";

interface ReturnLineState {
  selected: boolean;
  quantity: number;
  reason: string;
}

interface PurchaseReturnFormProps {
  purchases: PosPurchase[];
}

export function PurchaseReturnForm({ purchases }: PurchaseReturnFormProps) {
  const [selectedPurchase, setSelectedPurchase] = useState<PosPurchase | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [settlementType, setSettlementType] = useState("reduce_payable");
  const [returnReason, setReturnReason] = useState("");
  const [lineStates, setLineStates] = useState<ReturnLineState[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const filtered = searchQuery
    ? purchases.filter(
        (p) =>
          p.billReference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.includes(searchQuery),
      )
    : [];

  function handleSelectPurchase(purchase: PosPurchase) {
    setSelectedPurchase(purchase);
    setLineStates(
      (purchase.items ?? []).map(() => ({ selected: false, quantity: 1, reason: "" })),
    );
  }

  function updateLine(index: number, updates: Partial<ReturnLineState>) {
    setLineStates((prev) => prev.map((s, i) => (i === index ? { ...s, ...updates } : s)));
  }

  const items = selectedPurchase?.items ?? [];
  const selectedLines = lineStates
    .map((s, i) => ({ ...s, item: items[i] }))
    .filter((s) => s.selected && s.item);

  const returnTotal = selectedLines.reduce(
    (sum, l) => sum + l.quantity * l.item.costPrice,
    0,
  );

  async function handleSubmit() {
    if (!selectedPurchase || selectedLines.length === 0) {
      toast.error("Select at least one item to return");
      return;
    }
    if (!returnReason.trim()) {
      toast.error("Return reason is required");
      return;
    }
    setSubmitting(true);
    try {
      const result = await processPurchaseReturnAction({
        purchaseId: selectedPurchase.id,
        data: {
          originalPurchaseId: selectedPurchase.id,
          reason: returnReason,
          settlementType,
          items: selectedLines.map((l) => ({
            productId: l.item.productId,
            productVariantId: l.item.productVariantId ?? undefined,
            quantity: l.quantity,
            costPrice: l.item.costPrice,
            reason: l.reason || undefined,
          })),
        },
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success("Purchase return processed — debit note created");
      setSelectedPurchase(null);
      setLineStates([]);
      setSearchQuery("");
      setReturnReason("");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to process purchase return");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lookup Purchase</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Search by bill reference or purchase ID..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSelectedPurchase(null); }}
          />
          {filtered.length > 0 && !selectedPurchase && (
            <div className="border rounded-md max-h-48 overflow-auto">
              {filtered.slice(0, 10).map((purchase) => (
                <button
                  key={purchase.id}
                  type="button"
                  className="flex w-full items-center justify-between px-3 py-2 hover:bg-accent text-left text-sm"
                  onClick={() => handleSelectPurchase(purchase)}
                >
                  <span>{purchase.billReference ?? purchase.id.slice(0, 8)}</span>
                  <span className="text-muted-foreground">
                    Rs. {Number(purchase.totalAmount).toFixed(2)} · {purchase.items?.length ?? 0} items
                  </span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedPurchase && items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Items to Return</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10" />
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Purchased</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead className="text-right">Return Qty</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => {
                  const state = lineStates[index];
                  if (!state) return null;
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Checkbox
                          checked={state.selected}
                          onCheckedChange={(checked) => updateLine(index, { selected: !!checked })}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{item.productId.slice(0, 8)}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">Rs. {Number(item.costPrice).toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          value={state.quantity}
                          onChange={(e) => updateLine(index, {
                            quantity: Math.min(item.quantity, Math.max(1, parseInt(e.target.value) || 1)),
                          })}
                          className="w-16 h-8 text-sm"
                          min={1}
                          max={item.quantity}
                          disabled={!state.selected}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={state.reason}
                          onChange={(e) => updateLine(index, { reason: e.target.value })}
                          className="h-8 text-sm"
                          placeholder="Optional"
                          disabled={!state.selected}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selectedPurchase && selectedLines.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Settlement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-muted p-3">
              <div className="flex justify-between font-medium">
                <span>Return Total</span>
                <span>Rs. {returnTotal.toFixed(2)}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Settlement Method</Label>
                <Select value={settlementType} onValueChange={setSettlementType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reduce_payable">Reduce Payable</SelectItem>
                    <SelectItem value="supplier_credit">Supplier Credit</SelectItem>
                    <SelectItem value="refund_received">Refund Received</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Return Reason</Label>
                <Textarea
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Reason (required)..."
                  className="min-h-[60px]"
                />
              </div>
            </div>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
              Process Purchase Return
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
