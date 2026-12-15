"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { ShiftCashEvent } from "@/lib/api/pos/types";
import { addCashEventAction } from "@/lib/api/pos/action";

interface CashEventDialogProps {
  shiftId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEventAdded: (event: ShiftCashEvent) => void;
}

export function CashEventDialog({ shiftId, open, onOpenChange, onEventAdded }: CashEventDialogProps) {
  const [type, setType] = useState<string>("cash_in");
  const [amount, setAmount] = useState(0);
  const [reason, setReason] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (amount <= 0) {
      toast.error("Amount must be greater than zero");
      return;
    }
    if (!reason.trim()) {
      toast.error("Reason is required for cash events");
      return;
    }
    setSubmitting(true);
    try {
      const result = await addCashEventAction({
        shiftId,
        type,
        amount,
        reason,
        ...(note ? { note } : {}),
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      if (result?.data?.event) {
        toast.success("Cash event recorded");
        onEventAdded(result.data.event);
        onOpenChange(false);
        setAmount(0);
        setReason("");
        setCategory("");
        setNote("");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Failed to record cash event");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Cash Event</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <select
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="cash_in">Cash In</option>
              <option value="cash_out">Cash Out</option>
              <option value="cash_drop">Cash Drop (to safe/bank)</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Amount (Rs.) *</Label>
            <Input
              type="number"
              value={amount || ""}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              min={0}
              step={0.01}
            />
          </div>
          <div className="space-y-2">
            <Label>Reason *</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is cash being moved?" />
          </div>
          <div className="space-y-2">
            <Label>Category (optional)</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Petty cash, Deposit" />
          </div>
          <div className="space-y-2">
            <Label>Note (optional)</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Additional details..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || amount <= 0 || !reason.trim()}>
            {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
            Add Event
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
