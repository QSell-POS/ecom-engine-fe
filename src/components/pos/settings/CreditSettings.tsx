"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export function CreditSettings() {
  const [creditEnabled, setCreditEnabled] = useState(false);
  const [storeCreditEnabled, setStoreCreditEnabled] = useState(false);
  const [defaultLimit, setDefaultLimit] = useState(10000);
  const [enforcement, setEnforcement] = useState<"warn" | "block">("warn");

  function handleSave() {
    toast.success("Credit settings saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Credit & Store Credit</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium">Enable credit sales</Label>
            <p className="text-xs text-muted-foreground">Allow sales on customer due account.</p>
          </div>
          <Switch checked={creditEnabled} onCheckedChange={setCreditEnabled} />
        </div>
        {creditEnabled && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Default credit limit (Rs.)</Label>
              <Input type="number" value={defaultLimit} onChange={(e) => setDefaultLimit(Number(e.target.value))} min={0} />
            </div>
            <div className="space-y-2">
              <Label>Enforcement mode</Label>
              <Select value={enforcement} onValueChange={(v) => setEnforcement(v as "warn" | "block")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="warn">Warn (allow override)</SelectItem>
                  <SelectItem value="block">Block</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <Label className="font-medium">Enable store credit</Label>
            <p className="text-xs text-muted-foreground">Allow refunds to store credit and payment via store credit.</p>
          </div>
          <Switch checked={storeCreditEnabled} onCheckedChange={setStoreCreditEnabled} />
        </div>
        <Button size="sm" onClick={handleSave}>Save Credit Settings</Button>
      </CardContent>
    </Card>
  );
}
