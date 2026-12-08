"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { assignPlanAction } from "@/lib/api/subscription/action";
import type { SubscriptionPlan } from "@/lib/api/subscription/types";
import type { TenantRow } from "@/lib/api/subscription/grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function AssignPlanForm({ plans, tenants }: { plans: SubscriptionPlan[]; tenants: TenantRow[] }) {
  const router = useRouter();
  const [tenantId, setTenantId] = useState("");
  const [planId, setPlanId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tenantId || !planId) return;
    setLoading(true);
    setError(null);
    try {
      await assignPlanAction({ tenantId, planId });
      router.push("/platform/tenants");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Assign Plan to Tenant</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Tenant</Label>
            <Select value={tenantId} onValueChange={setTenantId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a tenant" />
              </SelectTrigger>
              <SelectContent>
                {tenants.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name} ({t.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Plan</Label>
            <Select value={planId} onValueChange={setPlanId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a plan" />
              </SelectTrigger>
              <SelectContent>
                {plans
                  .filter((p) => p.status !== "archived")
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => router.push("/platform/tenants")}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !tenantId || !planId}>
              {loading ? "Assigning…" : "Assign"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
