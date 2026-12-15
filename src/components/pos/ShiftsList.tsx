"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, ChevronRight } from "lucide-react";
import type { Register, Shift } from "@/lib/api/pos/types";

interface ShiftsListProps {
  registers: Register[];
  shiftsByRegister: Record<string, Shift[]>;
}

export function ShiftsList({ registers, shiftsByRegister }: ShiftsListProps) {
  const [selectedRegisterId, setSelectedRegisterId] = useState<string>(registers[0]?.id ?? "");

  const shifts = shiftsByRegister[selectedRegisterId] ?? [];

  return (
    <div className="space-y-4">
      <Select value={selectedRegisterId} onValueChange={setSelectedRegisterId}>
        <SelectTrigger className="w-64">
          <SelectValue placeholder="Select register" />
        </SelectTrigger>
        <SelectContent>
          {registers.map((r) => (
            <SelectItem key={r.id} value={r.id}>
              {r.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {shifts.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No shifts found for this register.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {shifts.map((shift) => (
            <Link key={shift.id} href={`/shift/${shift.id}`}>
              <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                <CardContent className="flex items-center gap-4 py-4">
                  <Clock className="size-5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {new Date(shift.startTime).toLocaleString()}
                      </span>
                      <Badge variant={shift.status === "open" ? "default" : "secondary"}>
                        {shift.status}
                      </Badge>
                      {shift.reviewStatus && (
                        <Badge variant={shift.reviewStatus === "accepted" ? "default" : "outline"}>
                          {shift.reviewStatus.replace(/_/g, " ")}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Opening: Rs. {Number(shift.openingBalance).toFixed(2)}
                      {shift.closingBalance != null && (
                        <> · Closing: Rs. {Number(shift.closingBalance).toFixed(2)}</>
                      )}
                      {shift.discrepancy != null && shift.discrepancy !== 0 && (
                        <span className={shift.discrepancy > 0 ? " text-green-600" : " text-destructive"}>
                          {" "}· Diff: Rs. {Number(shift.discrepancy).toFixed(2)}
                        </span>
                      )}
                    </p>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
