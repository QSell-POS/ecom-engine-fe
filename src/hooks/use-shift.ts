"use client";

import { useState, useCallback, useMemo } from "react";
import type { Shift } from "@/lib/api/pos/types";

export interface ShiftContextValue {
  currentShift: Shift | null;
  setCurrentShift: (shift: Shift | null) => void;
  isShiftOpen: boolean;
}

export function useShift(initialShift?: Shift | null): ShiftContextValue {
  const [currentShift, setCurrentShift] = useState<Shift | null>(initialShift ?? null);

  const isShiftOpen = useMemo(
    () => currentShift?.status === "open",
    [currentShift],
  );

  return { currentShift, setCurrentShift, isShiftOpen };
}
