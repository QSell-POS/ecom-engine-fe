"use client";

import { useState } from "react";
import type { ReturnPolicy } from "@/lib/api/pos/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveReturnPolicyAction } from "@/lib/api/pos/action";

export function ReturnPolicyForm({ policy }: { policy: ReturnPolicy | null }) {
  const [returnWindowDays, setReturnWindowDays] = useState(policy?.returnWindowDays ?? 7);
  const [requireReceipt, setRequireReceipt] = useState(policy?.requireReceipt ?? true);
  const [managerApprovalAbove, setManagerApprovalAbove] = useState(
    policy?.managerApprovalAboveAmount?.toString() ?? "",
  );
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const result = await saveReturnPolicyAction({
        data: {
          returnWindowDays,
          requireReceipt,
          managerApprovalAboveAmount: managerApprovalAbove ? Number(managerApprovalAbove) : null,
        },
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success("Return policy saved");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to save policy");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Return Policy</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="returnWindow">Return window (days)</Label>
          <Input
            id="returnWindow"
            type="number"
            value={returnWindowDays}
            onChange={(e) => setReturnWindowDays(Number(e.target.value))}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="requireReceipt">Require receipt for returns</Label>
          <Switch id="requireReceipt" checked={requireReceipt} onCheckedChange={setRequireReceipt} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="managerApproval">Manager approval above amount (Rs.)</Label>
          <Input
            id="managerApproval"
            type="number"
            placeholder="Leave empty for no limit"
            value={managerApprovalAbove}
            onChange={(e) => setManagerApprovalAbove(e.target.value)}
          />
        </div>

        <Button className="w-full" onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
          Save Policy
        </Button>
      </CardContent>
    </Card>
  );
}
