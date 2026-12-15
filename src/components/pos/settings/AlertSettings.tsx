"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface AlertRule {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  threshold: number;
  unit: string;
}

const DEFAULT_ALERTS: AlertRule[] = [
  { key: "mismatch_amount", label: "Mismatch alert", description: "Alert when discrepancy exceeds this amount.", enabled: true, threshold: 100, unit: "Rs." },
  { key: "shift_open_hours", label: "Shift open too long", description: "Alert when a shift has been open longer than this.", enabled: true, threshold: 12, unit: "hours" },
  { key: "repeated_mismatch", label: "Repeated mismatches", description: "Alert when same staff has this many mismatches.", enabled: true, threshold: 3, unit: "times" },
  { key: "large_cash_out", label: "Large cash-out", description: "Alert when a single cash-out exceeds this amount.", enabled: false, threshold: 5000, unit: "Rs." },
  { key: "excess_voids", label: "Excess voids/refunds", description: "Alert when voids or refunds exceed this count in a shift.", enabled: false, threshold: 5, unit: "count" },
];

export function AlertSettings() {
  const [alerts, setAlerts] = useState<AlertRule[]>(DEFAULT_ALERTS);

  function toggleEnabled(key: string) {
    setAlerts((prev) => prev.map((a) => (a.key === key ? { ...a, enabled: !a.enabled } : a)));
  }

  function updateThreshold(key: string, threshold: number) {
    setAlerts((prev) => prev.map((a) => (a.key === key ? { ...a, threshold } : a)));
  }

  function handleSave() {
    toast.success("Alert settings saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Alert Thresholds</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {alerts.map((alert) => (
          <div key={alert.key} className="flex items-center gap-4 py-2 border-b last:border-0">
            <Switch checked={alert.enabled} onCheckedChange={() => toggleEnabled(alert.key)} />
            <div className="flex-1 min-w-0">
              <Label className="font-medium">{alert.label}</Label>
              <p className="text-xs text-muted-foreground">{alert.description}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Input
                type="number"
                value={alert.threshold}
                onChange={(e) => updateThreshold(alert.key, Number(e.target.value))}
                className="w-24 h-8 text-sm"
                min={0}
                disabled={!alert.enabled}
              />
              <span className="text-xs text-muted-foreground">{alert.unit}</span>
            </div>
          </div>
        ))}
        <Button size="sm" onClick={handleSave}>Save Alert Settings</Button>
      </CardContent>
    </Card>
  );
}
