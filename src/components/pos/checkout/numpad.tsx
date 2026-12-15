"use client";

import { Button } from "@/components/ui/button";
import { Delete } from "lucide-react";

interface NumpadProps {
  value: string;
  onChange: (val: string) => void;
}

const QUICK_AMOUNTS = [50, 100, 500, 1000];

export function Numpad({ value, onChange }: NumpadProps) {
  function press(digit: string) {
    if (digit === "." && value.includes(".")) return;
    onChange(value === "0" && digit !== "." ? digit : value + digit);
  }

  function backspace() {
    if (value.length <= 1) {
      onChange("0");
    } else {
      onChange(value.slice(0, -1));
    }
  }

  function clear() {
    onChange("0");
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        {QUICK_AMOUNTS.map((amt) => (
          <Button
            key={amt}
            variant="outline"
            size="sm"
            className="flex-1 min-h-[44px] text-xs"
            onClick={() => onChange(String(amt))}
          >
            {amt}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <Button
            key={d}
            variant="outline"
            className="min-h-[48px] text-lg font-medium"
            onClick={() => press(d)}
          >
            {d}
          </Button>
        ))}
        <Button variant="outline" className="min-h-[48px] text-lg" onClick={() => press(".")}>
          .
        </Button>
        <Button variant="outline" className="min-h-[48px] text-lg font-medium" onClick={() => press("0")}>
          0
        </Button>
        <Button variant="outline" className="min-h-[48px]" onClick={backspace}>
          <Delete className="size-5" />
        </Button>
      </div>
      <Button variant="secondary" className="w-full min-h-[44px]" onClick={clear}>
        Clear
      </Button>
    </div>
  );
}
