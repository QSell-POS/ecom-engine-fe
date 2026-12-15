"use client";

import type { Shift } from "@/lib/api/pos/types";
import { ShiftReview } from "@/components/pos/ShiftReview";
import { ExplainDifference } from "./explain-difference";

interface ShiftReviewPanelProps {
  shift: Shift;
}

export function ShiftReviewPanel({ shift }: ShiftReviewPanelProps) {
  return (
    <div className="space-y-6">
      <ExplainDifference shiftId={shift.id} />
      <ShiftReview shift={shift} />
    </div>
  );
}
