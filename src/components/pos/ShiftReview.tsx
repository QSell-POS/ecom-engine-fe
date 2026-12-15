"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Shift } from "@/lib/api/pos/types";
import { reviewShiftAction } from "@/lib/api/pos/action";

interface ShiftReviewProps {
  shift: Shift;
}

const REVIEW_ACTIONS = [
  { status: "accepted", label: "Accept", variant: "default" as const },
  { status: "shortage_recorded", label: "Record Shortage", variant: "outline" as const },
  { status: "written_off", label: "Write Off", variant: "outline" as const },
  { status: "adjusted", label: "Post Adjustment", variant: "outline" as const },
] as const;

export function ShiftReview({ shift }: ShiftReviewProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState<string | null>(null);

  async function handleReview(reviewStatus: string) {
    setSubmitting(reviewStatus);
    try {
      const result = await reviewShiftAction({
        shiftId: shift.id,
        reviewStatus,
        reviewNote: note || undefined,
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success(`Shift ${reviewStatus.replace(/_/g, " ")}`);
      router.push(`/shift/${shift.id}`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? "Review failed");
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Expected Cash</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">Rs. {Number(shift.expectedCash ?? 0).toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Counted Cash</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">Rs. {Number(shift.countedCash ?? 0).toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Discrepancy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${(shift.discrepancy ?? 0) >= 0 ? "text-green-600" : "text-destructive"}`}>
              Rs. {Number(shift.discrepancy ?? 0).toFixed(2)}
            </p>
            {shift.discrepancyStatus && (
              <Badge variant="outline" className="mt-1">{shift.discrepancyStatus}</Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {shift.staffReason && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Staff Explanation</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{shift.staffReason}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Review Decision</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Review Note (optional)</Label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note for the record..."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {REVIEW_ACTIONS.map(({ status, label, variant }) => (
              <Button
                key={status}
                variant={variant}
                onClick={() => handleReview(status)}
                disabled={submitting !== null}
              >
                {submitting === status && <Loader2 className="size-4 mr-2 animate-spin" />}
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
