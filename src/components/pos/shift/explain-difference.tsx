"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Loader2 } from "lucide-react";
import { getExplainDifference } from "@/lib/api/pos/service";

interface ExplainDifferenceProps {
  shiftId: string;
}

interface DifferenceEntry {
  label: string;
  type: string;
  amount: number;
  direction: "add" | "subtract";
  flagged?: boolean;
  flagReason?: string;
}

export function ExplainDifference({ shiftId }: ExplainDifferenceProps) {
  const [entries, setEntries] = useState<DifferenceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getExplainDifference(shiftId);
        if (cancelled) return;
        if (data && Array.isArray(data.entries)) {
          setEntries(data.entries);
        } else if (data) {
          const mapped: DifferenceEntry[] = [];
          if (data.openingBalance != null) {
            mapped.push({ label: "Opening Balance", type: "opening", amount: Number(data.openingBalance), direction: "add" });
          }
          if (data.openingDifference && Math.abs(Number(data.openingDifference)) >= 0.01) {
            mapped.push({ label: "Opening Difference", type: "opening_diff", amount: Number(data.openingDifference), direction: "add", flagged: true, flagReason: "Carry-over mismatch" });
          }
          if (data.cashSales != null) {
            mapped.push({ label: "Cash Sales", type: "cash_sales", amount: Number(data.cashSales), direction: "add" });
          }
          if (data.cashDuePayments != null && Number(data.cashDuePayments) > 0) {
            mapped.push({ label: "Cash Due Payments Received", type: "due_payments", amount: Number(data.cashDuePayments), direction: "add" });
          }
          if (data.cashRefunds != null && Number(data.cashRefunds) > 0) {
            mapped.push({ label: "Cash Refunds", type: "refunds", amount: Number(data.cashRefunds), direction: "subtract", flagged: true, flagReason: "Reduces expected cash" });
          }
          if (data.cashSupplierPayments != null && Number(data.cashSupplierPayments) > 0) {
            mapped.push({ label: "Cash Supplier Payments", type: "supplier", amount: Number(data.cashSupplierPayments), direction: "subtract" });
          }
          if (Array.isArray(data.cashEvents)) {
            for (const evt of data.cashEvents) {
              const evtType = evt.type as string;
              const amt = Number(evt.amount);
              const isSubtract = evtType === "cash_out" || evtType === "cash_drop" || evtType === "cash_refund";
              const flagged = amt >= 5000 || !evt.reason;
              mapped.push({
                label: `${evtType.replace(/_/g, " ")}${evt.reason ? `: ${evt.reason}` : ""}`,
                type: evtType,
                amount: amt,
                direction: isSubtract ? "subtract" : "add",
                flagged,
                flagReason: flagged ? (amt >= 5000 ? "Large amount" : "No reason given") : undefined,
              });
            }
          }
          setEntries(mapped);
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message ?? "Failed to load explanation");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [shiftId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-destructive py-4">{error}</p>;
  }

  let runningTotal = 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Expected Cash Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Entry</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Running Total</TableHead>
              <TableHead>Flag</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry, i) => {
              runningTotal += entry.direction === "add" ? entry.amount : -entry.amount;
              return (
                <TableRow key={i} className={entry.flagged ? "bg-amber-50/50 dark:bg-amber-950/10" : ""}>
                  <TableCell className="text-sm">{entry.label}</TableCell>
                  <TableCell className={`text-right text-sm font-medium ${entry.direction === "subtract" ? "text-destructive" : ""}`}>
                    {entry.direction === "subtract" ? "−" : "+"}Rs. {entry.amount.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right text-sm">Rs. {runningTotal.toFixed(2)}</TableCell>
                  <TableCell>
                    {entry.flagged && (
                      <Badge variant="outline" className="text-amber-600 border-amber-300 gap-1">
                        <AlertTriangle className="size-3" />
                        {entry.flagReason}
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {entries.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                  No entries found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {entries.length > 0 && (
          <div className="mt-4 flex justify-end text-sm font-bold">
            Expected Cash: Rs. {runningTotal.toFixed(2)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
