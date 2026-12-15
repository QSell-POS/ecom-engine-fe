"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export function IrdSettings() {
  const [irdEnabled, setIrdEnabled] = useState(false);
  const [businessPan, setBusinessPan] = useState("");
  const [cbmsEndpoint, setCbmsEndpoint] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [sandbox, setSandbox] = useState(true);

  function handleSave() {
    toast.success("IRD settings saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">IRD / CBMS Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium">Enable IRD mode</Label>
            <p className="text-xs text-muted-foreground">Post bills and credit notes to CBMS in real time.</p>
          </div>
          <Switch checked={irdEnabled} onCheckedChange={setIrdEnabled} />
        </div>
        {irdEnabled && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Business PAN</Label>
                <Input value={businessPan} onChange={(e) => setBusinessPan(e.target.value)} placeholder="123456789" />
              </div>
              <div className="space-y-2">
                <Label>CBMS Endpoint URL</Label>
                <Input value={cbmsEndpoint} onChange={(e) => setCbmsEndpoint(e.target.value)} placeholder="https://cbms.ird.gov.np/..." />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={sandbox} onCheckedChange={setSandbox} />
              <Label>{sandbox ? "Sandbox mode" : "Production mode"}</Label>
            </div>
          </>
        )}
        <Button size="sm" onClick={handleSave}>Save IRD Settings</Button>
      </CardContent>
    </Card>
  );
}
