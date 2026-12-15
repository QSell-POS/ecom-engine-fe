"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { PosSale } from "@/lib/api/pos/types";
import { processReturnAction } from "@/lib/api/pos/action";

interface ReturnableItem {
  orderItemId: string;
  productName: string;
  soldQty: number;
  priorReturned: number;
  maxReturnable: number;
  unitPrice: number;
}

interface ReturnLineState {
  selected: boolean;
  quantity: number;
  restockDecision: string;
  reason: string;
}

interface SalesReturnFormProps {
  sales: PosSale[];
  currentShiftId?: string;
}

export function SalesReturnForm({ sales, currentShiftId }: SalesReturnFormProps) {
  const [searchBill, setSearchBill] = useState("");
  const [selectedSale, setSelectedSale] = useState<PosSale | null>(null);
  const [settlementType, setSettlementType] = useState("refund");
  const [returnReason, setReturnReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validating, setValidating] = useState(false);

  const [returnableItems, setReturnableItems] = useState<ReturnableItem[]>([]);
  const [lineStates, setLineStates] = useState<ReturnLineState[]>([]);

  const filteredSales = searchBill
    ? sales.filter((s) => s.billNumber?.toLowerCase().includes(searchBill.toLowerCase()))
    : [];

  async function handleSelectSale(sale: PosSale) {
    setSelectedSale(sale);
    setValidating(true);
    try {
      const res = await fetch(`/api/admin/pos/sales/${sale.id}/validate-return`);
      if (res.ok) {
        const data = await res.json();
        const items: ReturnableItem[] = (data.items ?? []).map((item: any) => ({
          orderItemId: item.orderItemId,
          productName: item.productName ?? item.productId,
          soldQty: item.soldQty ?? item.quantity,
          priorReturned: item.priorReturned ?? 0,
          maxReturnable: (item.soldQty ?? item.quantity) - (item.priorReturned ?? 0),
          unitPrice: item.unitPrice ?? 0,
        }));
        setReturnableItems(items);
        setLineStates(items.map(() => ({
          selected: false,
          quantity: 1,
          restockDecision: "return_to_stock",
          reason: "",
        })));
      } else {
        toast.error("Cannot validate return for this sale");
        setReturnableItems([]);
      }
    } catch {
      toast.error("Failed to validate return");
    } finally {
      setValidating(false);
    }
  }

  function updateLine(index: number, updates: Partial<ReturnLineState>) {
    setLineStates((prev) => prev.map((s, i) => (i === index ? { ...s, ...updates } : s)));
  }

  const selectedLines = lineStates
    .map((s, i) => ({ ...s, item: returnableItems[i] }))
    .filter((s) => s.selected && s.item);

  const returnTotal = selectedLines.reduce(
    (sum, l) => sum + l.quantity * l.item.unitPrice,
    0,
  );

  async function handleSubmit() {
    if (!selectedSale || selectedLines.length === 0) {
      toast.error("Select at least one item to return");
      return;
    }
    if (!returnReason.trim()) {
      toast.error("Return reason is required");
      return;
    }
    if (!currentShiftId) {
      toast.error("No active shift. Open a shift from the register page first.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await processReturnAction({
        shiftId: currentShiftId,
        data: {
          originalSaleId: selectedSale.id,
          reason: returnReason,
          settlementType,
          items: selectedLines.map((l) => ({
            orderItemId: l.item.orderItemId,
            quantity: l.quantity,
            restockDecision: l.restockDecision,
            reason: l.reason || undefined,
          })),
        },
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success("Return processed — credit note created");
      setSelectedSale(null);
      setReturnableItems([]);
      setLineStates([]);
      setSearchBill("");
      setReturnReason("");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to process return");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lookup Original Sale</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by bill number..."
              value={searchBill}
              onChange={(e) => { setSearchBill(e.target.value); setSelectedSale(null); }}
              className="pl-10"
            />
          </div>

          {filteredSales.length > 0 && !selectedSale && (
            <div className="border rounded-md max-h-48 overflow-auto">
              {filteredSales.slice(0, 10).map((sale) => (
                <button
                  key={sale.id}
                  type="button"
                  className="flex w-full items-center justify-between px-3 py-2 hover:bg-accent text-left"
                  onClick={() => handleSelectSale(sale)}
                >
                  <span className="font-medium">{sale.billNumber}</span>
                  <span className="text-sm text-muted-foreground">
                    Rs. {Number(sale.taxableAmount).toFixed(2)} — {new Date(sale.createdAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          )}

          {selectedSale && (
            <div className="rounded-md border p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">Bill #{selectedSale.billNumber}</span>
                <Button variant="ghost" size="sm" onClick={() => { setSelectedSale(null); setReturnableItems([]); }}>
                  Change
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {validating && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Validating return eligibility...
        </div>
      )}

      {selectedSale && returnableItems.length > 0 && (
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
                  <TableHead className="text-right">Sold</TableHead>
                  <TableHead className="text-right">Returnable</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead>Restock</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returnableItems.map((item, index) => {
                  const state = lineStates[index];
                  if (!state) return null;
                  return (
                    <TableRow key={item.orderItemId}>
                      <TableCell>
                        <Checkbox
                          checked={state.selected}
                          onCheckedChange={(checked) => updateLine(index, { selected: !!checked })}
                          disabled={item.maxReturnable <= 0}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell className="text-right">{item.soldQty}</TableCell>
                      <TableCell className="text-right">{item.maxReturnable}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          value={state.quantity}
                          onChange={(e) => updateLine(index, {
                            quantity: Math.min(item.maxReturnable, Math.max(1, parseInt(e.target.value) || 1)),
                          })}
                          className="w-16 h-8 text-sm"
                          min={1}
                          max={item.maxReturnable}
                          disabled={!state.selected}
                        />
                      </TableCell>
                      <TableCell>
                        <select
                          className="rounded-md border px-2 py-1 text-sm"
                          value={state.restockDecision}
                          onChange={(e) => updateLine(index, { restockDecision: e.target.value })}
                          disabled={!state.selected}
                        >
                          <option value="return_to_stock">Return to Stock</option>
                          <option value="not_restockable">Not Restockable</option>
                          <option value="damaged_scrap">Damaged / Scrap</option>
                        </select>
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

      {selectedSale && selectedLines.length > 0 && (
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
                    <SelectItem value="refund">Cash Refund</SelectItem>
                    <SelectItem value="store_credit">Store Credit</SelectItem>
                    <SelectItem value="due_reduction">Reduce Customer Due</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Return Reason</Label>
                <Textarea
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Reason for return (required)..."
                  className="min-h-[60px]"
                />
              </div>
            </div>

            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
              Process Return
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
