"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Shift } from "@/lib/api/pos/types";
import { closeShiftAction } from "@/lib/api/pos/action";

interface CloseShiftDialogProps {
  shift: Shift;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShiftClosed: (shift: Shift) => void;
}

export function CloseShiftDialog({ shift, open, onOpenChange, onShiftClosed }: CloseShiftDialogProps) {
  const DENOMINATIONS = [1000, 500, 100, 50, 20, 10, 5, 2, 1] as const;
  const [denomCounts, setDenomCounts] = useState<Record<number, number>>(() =>
    Object.fromEntries(DENOMINATIONS.map((d) => [d, 0])),
  );
  const countedCash = DENOMINATIONS.reduce((sum, d) => sum + d * (denomCounts[d] || 0), 0);
  const [blindClosing, setBlindClosing] = useState(false);
  const [staffReason, setStaffReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateDenom(denom: number, count: number) {
    setDenomCounts((prev) => ({ ...prev, [denom]: Math.max(0, count) }));
  }

  async function handleClose() {
    setSubmitting(true);
    try {
      const result = await closeShiftAction({
        shiftId: shift.id,
        countedCash,
        blindClosing,
        staffReason: staffReason || undefined,
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      if (result?.data?.shift) {
        toast.success("Shift closed");
        onShiftClosed(result.data.shift);
        onOpenChange(false);
      }
    } catch (err: any) {
      toast.error(err.message ?? "Failed to close shift");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Close Shift</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="blind-closing">Blind Closing</Label>
            <Switch
              id="blind-closing"
              checked={blindClosing}
              onCheckedChange={setBlindClosing}
            />
          </div>
          {blindClosing && (
            <p className="text-xs text-muted-foreground">
              Expected cash is hidden. Count honestly before entering.
            </p>
          )}
          <div className="space-y-2">
            <Label>Denomination Count</Label>
            <div className="grid grid-cols-3 gap-2">
              {DENOMINATIONS.map((d) => (
                <div key={d} className="flex items-center gap-1">
                  <span className="text-xs w-10 text-right text-muted-foreground">Rs.{d}</span>
                  <Input
                    type="number"
                    value={denomCounts[d] || ""}
                    onChange={(e) => updateDenom(d, parseInt(e.target.value) || 0)}
                    className="h-8 text-sm"
                    min={0}
                  />
                </div>
              ))}
            </div>
            <div className="text-right text-sm font-medium">
              Counted Total: Rs. {countedCash.toFixed(2)}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Staff Reason {!blindClosing && "(required if mismatch)"}</Label>
            <Textarea
              value={staffReason}
              onChange={(e) => setStaffReason(e.target.value)}
              placeholder="Explain any discrepancy..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleClose} disabled={submitting}>
            {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
            Close Shift
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
