"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export function LoyaltySettings() {
  const [enabled, setEnabled] = useState(false);
  const [pointsPerRs, setPointsPerRs] = useState(1);
  const [pointValue, setPointValue] = useState(1);
  const [minRedeem, setMinRedeem] = useState(100);

  function handleSave() {
    toast.success("Loyalty settings saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Loyalty Programme</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium">Enable loyalty</Label>
            <p className="text-xs text-muted-foreground">Customers earn and redeem loyalty points at checkout.</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        {enabled && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Points per Rs. spent</Label>
              <Input type="number" value={pointsPerRs} onChange={(e) => setPointsPerRs(Number(e.target.value))} min={0} step={0.1} />
            </div>
            <div className="space-y-2">
              <Label>Point value (Rs.)</Label>
              <Input type="number" value={pointValue} onChange={(e) => setPointValue(Number(e.target.value))} min={0} step={0.01} />
            </div>
            <div className="space-y-2">
              <Label>Min. points to redeem</Label>
              <Input type="number" value={minRedeem} onChange={(e) => setMinRedeem(Number(e.target.value))} min={0} />
            </div>
          </div>
        )}
        <Button size="sm" onClick={handleSave}>Save Loyalty Settings</Button>
      </CardContent>
    </Card>
  );
}
