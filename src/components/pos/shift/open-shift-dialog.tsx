"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Shift } from "@/lib/api/pos/types";
import { openShiftAction } from "@/lib/api/pos/action";

interface OpenShiftDialogProps {
  registerId: string;
  previousCarryOver: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShiftOpened: (shift: Shift) => void;
}

export function OpenShiftDialog({
  registerId,
  previousCarryOver,
  open,
  onOpenChange,
  onShiftOpened,
}: OpenShiftDialogProps) {
  const [openingBalance, setOpeningBalance] = useState(previousCarryOver ?? 0);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const diff = previousCarryOver != null ? openingBalance - previousCarryOver : 0;
  const hasDiff = Math.abs(diff) >= 0.01;

  async function handleOpen() {
    if (hasDiff && !reason.trim()) {
      toast.error("Reason required when opening balance differs from previous carry-over");
      return;
    }
    setSubmitting(true);
    try {
      const result = await openShiftAction({
        registerId,
        openingBalance,
        ...(hasDiff ? { openingDifferenceReason: reason } : {}),
      } as any);
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      if (result?.data?.shift) {
        toast.success("Shift opened");
        onShiftOpened(result.data.shift);
        onOpenChange(false);
      }
    } catch (err: any) {
      toast.error(err.message ?? "Failed to open shift");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Open Shift</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {previousCarryOver != null && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <span className="text-muted-foreground">Previous shift carry-over: </span>
              <span className="font-medium">Rs. {previousCarryOver.toFixed(2)}</span>
            </div>
          )}
          <div className="space-y-2">
            <Label>Opening Cash Balance (Rs.)</Label>
            <Input
              type="number"
              value={openingBalance || ""}
              onChange={(e) => setOpeningBalance(parseFloat(e.target.value) || 0)}
              min={0}
              step={0.01}
              autoFocus
            />
          </div>
          {hasDiff && (
            <>
              <div className="rounded-md border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-3 text-sm">
                <span className="text-amber-700 dark:text-amber-400">
                  Opening balance differs by Rs. {diff.toFixed(2)} from carry-over.
                </span>
              </div>
              <div className="space-y-2">
                <Label>Reason for difference *</Label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why the opening balance differs..."
                />
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleOpen} disabled={submitting}>
            {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
            Open Shift
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
