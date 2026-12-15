"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function ReceiptSettings() {
  const [businessName, setBusinessName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [pan, setPan] = useState("");
  const [footerText, setFooterText] = useState("");
  const [showLogo, setShowLogo] = useState(true);
  const [showBarcode, setShowBarcode] = useState(true);

  function handleSave() {
    toast.success("Receipt settings saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Receipt Layout</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Business Name</Label>
            <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Your Business" />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977-..." />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="City, Street" />
          </div>
          <div className="space-y-2">
            <Label>PAN</Label>
            <Input value={pan} onChange={(e) => setPan(e.target.value)} placeholder="PAN Number" />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Footer Text</Label>
          <Textarea value={footerText} onChange={(e) => setFooterText(e.target.value)} placeholder="Thank you for shopping!" rows={2} />
        </div>
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <Switch checked={showLogo} onCheckedChange={setShowLogo} />
            <Label>Show Logo</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={showBarcode} onCheckedChange={setShowBarcode} />
            <Label>Show Barcode</Label>
          </div>
        </div>
        <Button size="sm" onClick={handleSave}>Save Receipt Settings</Button>
      </CardContent>
    </Card>
  );
}
