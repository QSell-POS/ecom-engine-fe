"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export function ShiftSettings() {
  const [requireShift, setRequireShift] = useState(true);
  const [blindClosing, setBlindClosing] = useState(true);
  const [shiftOpenTimeout, setShiftOpenTimeout] = useState(12);
  const [mismatchTolerance, setMismatchTolerance] = useState(5);

  function handleSave() {
    toast.success("Shift settings saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Shift Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium">Require shift before selling</Label>
            <p className="text-xs text-muted-foreground">Staff must open a shift before making sales.</p>
          </div>
          <Switch checked={requireShift} onCheckedChange={setRequireShift} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium">Blind closing</Label>
            <p className="text-xs text-muted-foreground">Hide expected cash during shift close for honest counting.</p>
          </div>
          <Switch checked={blindClosing} onCheckedChange={setBlindClosing} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Shift open timeout (hours)</Label>
            <Input type="number" value={shiftOpenTimeout} onChange={(e) => setShiftOpenTimeout(Number(e.target.value))} min={1} />
            <p className="text-xs text-muted-foreground">Alert if a shift is open longer than this.</p>
          </div>
          <div className="space-y-2">
            <Label>Mismatch tolerance (Rs.)</Label>
            <Input type="number" value={mismatchTolerance} onChange={(e) => setMismatchTolerance(Number(e.target.value))} min={0} step={0.01} />
            <p className="text-xs text-muted-foreground">Small differences within this amount auto-match.</p>
          </div>
        </div>
        <Button size="sm" onClick={handleSave}>Save Shift Settings</Button>
      </CardContent>
    </Card>
  );
}
