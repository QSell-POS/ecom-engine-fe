"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle } from "lucide-react";
import type { Shift, ShiftCashEvent } from "@/lib/api/pos/types";
import { CloseShiftDialog } from "./shift/close-shift-dialog";
import { CashEventDialog } from "./shift/cash-event-dialog";
import { ExplainDifference } from "./shift/explain-difference";

interface ShiftDetailProps {
  shift: Shift;
  cashEvents: ShiftCashEvent[];
}

export function ShiftDetail({ shift: initialShift, cashEvents: initialEvents }: ShiftDetailProps) {
  const [shift, setShift] = useState(initialShift);
  const [cashEvents, setCashEvents] = useState(initialEvents);
  const [closeOpen, setCloseOpen] = useState(false);
  const [cashEventOpen, setCashEventOpen] = useState(false);
  const [showExplain, setShowExplain] = useState(false);

  const hasDiscrepancy = shift.discrepancy != null && Math.abs(Number(shift.discrepancy)) >= 0.01;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={shift.status === "open" ? "default" : "secondary"} className="text-base">
              {shift.status}
            </Badge>
            {shift.reviewStatus && shift.reviewStatus !== "accepted" && (
              <Badge variant="outline" className="ml-2">{shift.reviewStatus.replace(/_/g, " ")}</Badge>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Opening Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">Rs. {Number(shift.openingBalance).toFixed(2)}</p>
            {shift.openingDifference != null && Math.abs(Number(shift.openingDifference)) >= 0.01 && (
              <p className="text-xs text-amber-600 mt-1">
                Opening difference: Rs. {Number(shift.openingDifference).toFixed(2)}
                {shift.openingDifferenceReason && ` — ${shift.openingDifferenceReason}`}
              </p>
            )}
          </CardContent>
        </Card>
        {shift.closingBalance != null && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Closing Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">Rs. {Number(shift.closingBalance).toFixed(2)}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {shift.status === "closed" && shift.expectedCash != null && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cash Reconciliation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Expected Cash</span>
              <span className="font-medium">Rs. {Number(shift.expectedCash).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Counted Cash</span>
              <span className="font-medium">Rs. {Number(shift.countedCash).toFixed(2)}</span>
            </div>
            {shift.discrepancy != null && (
              <div className={`flex justify-between font-bold ${Number(shift.discrepancy) >= 0 ? "text-green-600" : "text-destructive"}`}>
                <span>Discrepancy</span>
                <span>Rs. {Number(shift.discrepancy).toFixed(2)}</span>
              </div>
            )}
            {shift.staffReason && (
              <div className="pt-2 border-t">
                <span className="text-muted-foreground">Staff Reason: </span>
                <span>{shift.staffReason}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {shift.status === "closed" && hasDiscrepancy && (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowExplain(!showExplain)}>
            <AlertTriangle className="size-4 mr-2" />
            {showExplain ? "Hide" : "Show"} Explain Difference
          </Button>
          {shift.reviewStatus === "pending_review" && (
            <Link href={`/pos/shift/${shift.id}/review`}>
              <Button>Review This Shift</Button>
            </Link>
          )}
        </div>
      )}

      {showExplain && <ExplainDifference shiftId={shift.id} />}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Cash Events</CardTitle>
          {shift.status === "open" && (
            <Button size="sm" onClick={() => setCashEventOpen(true)}>
              Add Cash Event
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {cashEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No cash events yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cashEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>{new Date(event.timestamp).toLocaleTimeString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{event.type.replace(/_/g, " ")}</Badge>
                    </TableCell>
                    <TableCell className="text-right">Rs. {Number(event.amount).toFixed(2)}</TableCell>
                    <TableCell>{event.reason ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {shift.status === "open" && (
        <div className="flex justify-end">
          <Button variant="destructive" onClick={() => setCloseOpen(true)}>
            Close Shift
          </Button>
        </div>
      )}

      <CloseShiftDialog
        shift={shift}
        open={closeOpen}
        onOpenChange={setCloseOpen}
        onShiftClosed={(closed) => setShift(closed)}
      />

      <CashEventDialog
        shiftId={shift.id}
        open={cashEventOpen}
        onOpenChange={setCashEventOpen}
        onEventAdded={(event) => setCashEvents((prev) => [...prev, event])}
      />
    </div>
  );
}
