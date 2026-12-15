"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const DEFAULT_METHODS = [
  { key: "cash", label: "Cash", affectsCashDrawer: true },
  { key: "card", label: "Card", affectsCashDrawer: false },
  { key: "wallet", label: "Digital Wallet / QR", affectsCashDrawer: false },
  { key: "store_credit", label: "Store Credit", affectsCashDrawer: false },
  { key: "loyalty", label: "Loyalty Points", affectsCashDrawer: false },
];

interface PaymentMethod {
  key: string;
  label: string;
  enabled: boolean;
  affectsCashDrawer: boolean;
}

export function PaymentMethodsSettings() {
  const [methods, setMethods] = useState<PaymentMethod[]>(
    DEFAULT_METHODS.map((m) => ({ ...m, enabled: m.key === "cash" || m.key === "card" })),
  );

  function toggleEnabled(key: string) {
    setMethods((prev) => prev.map((m) => (m.key === key ? { ...m, enabled: !m.enabled } : m)));
  }

  function toggleCashDrawer(key: string) {
    setMethods((prev) => prev.map((m) => (m.key === key ? { ...m, affectsCashDrawer: !m.affectsCashDrawer } : m)));
  }

  function handleSave() {
    toast.success("Payment methods saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Payment Methods</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {methods.map((method) => (
          <div key={method.key} className="flex items-center justify-between gap-4 py-2 border-b last:border-0">
            <div className="flex items-center gap-3">
              <Switch checked={method.enabled} onCheckedChange={() => toggleEnabled(method.key)} />
              <Label className="font-medium">{method.label}</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={method.affectsCashDrawer} onCheckedChange={() => toggleCashDrawer(method.key)} disabled={!method.enabled} />
              <Label className="text-xs text-muted-foreground">Affects cash drawer</Label>
            </div>
          </div>
        ))}
        <Button size="sm" onClick={handleSave}>Save Payment Methods</Button>
      </CardContent>
    </Card>
  );
}
