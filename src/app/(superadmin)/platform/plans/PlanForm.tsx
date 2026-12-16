"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type {
  CreatePlanPayload,
  EntitlementRuleType,
  PlanEntitlement,
  PlanPrice,
  PriceCurrency,
  PriceInterval,
  SubscriptionPlan,
  UpdatePlanPayload,
} from "@/lib/api/subscription/types";
import { createPlanAction, updatePlanAction } from "@/lib/api/subscription/action";
import { APP_META, type AppId } from "@/lib/api/launcher/types";
import { ALL_ENTITLEMENT_KEYS, ENTITLEMENT_LABELS } from "./entitlement-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const CURRENCIES: PriceCurrency[] = ["NPR", "INR", "USD"];
const INTERVALS: PriceInterval[] = ["monthly", "yearly"];
const APP_IDS = Object.keys(APP_META) as AppId[];

type PriceRow = { currency: PriceCurrency; interval: PriceInterval; amount: string; trialDays: string };
type EntitlementRow = {
  key: string;
  ruleType: EntitlementRuleType;
  valueNumeric: string;
  valueBoolean: boolean;
  valueList: string;
};

function toPriceRows(prices: PlanPrice[]): PriceRow[] {
  if (!prices.length) {
    return CURRENCIES.flatMap((c) =>
      INTERVALS.map((i) => ({ currency: c, interval: i, amount: "0", trialDays: "0" })),
    );
  }
  return prices.map((p) => ({
    currency: p.currency,
    interval: p.interval,
    amount: p.amount,
    trialDays: String(p.trialDays),
  }));
}

function toEntitlementRows(entitlements: PlanEntitlement[]): EntitlementRow[] {
  return entitlements.map((e) => ({
    key: e.key,
    ruleType: e.ruleType,
    valueNumeric: e.valueNumeric !== null ? String(e.valueNumeric) : "",
    valueBoolean: e.valueBoolean ?? false,
    valueList: e.valueList?.join(", ") ?? "",
  }));
}

export function PlanForm({ plan }: { plan?: SubscriptionPlan }) {
  const router = useRouter();
  const isEdit = !!plan;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(plan?.name ?? "");
  const [slug, setSlug] = useState(plan?.slug ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [status, setStatus] = useState<string>(plan?.status ?? "draft");
  const [appId, setAppId] = useState<string>(plan?.app ?? "all");
  const [showOnLanding, setShowOnLanding] = useState(plan?.showOnLandingPage ?? false);
  const [isDefault, setIsDefault] = useState(plan?.isDefault ?? false);
  const [sortOrder, setSortOrder] = useState(String(plan?.sortOrder ?? 0));

  const [prices, setPrices] = useState<PriceRow[]>(() => toPriceRows(plan?.prices ?? []));
  const [entitlements, setEntitlements] = useState<EntitlementRow[]>(() =>
    plan?.entitlements?.length ? toEntitlementRows(plan.entitlements) : [],
  );

  function addPrice() {
    setPrices((prev) => [...prev, { currency: "NPR", interval: "monthly", amount: "0", trialDays: "0" }]);
  }

  function removePrice(idx: number) {
    setPrices((prev) => prev.filter((_, i) => i !== idx));
  }

  function updatePrice(idx: number, field: keyof PriceRow, value: string) {
    setPrices((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  }

  function addEntitlement() {
    setEntitlements((prev) => [
      ...prev,
      { key: "", ruleType: "numeric" as const, valueNumeric: "0", valueBoolean: false, valueList: "" },
    ]);
  }

  function removeEntitlement(idx: number) {
    setEntitlements((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateEntitlement(idx: number, field: keyof EntitlementRow, value: string | boolean) {
    setEntitlements((prev) => prev.map((e, i) => (i === idx ? { ...e, [field]: value } : e)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const pricePayload = prices.map((p) => ({
      currency: p.currency,
      interval: p.interval,
      amount: parseFloat(p.amount) || 0,
      trialDays: parseInt(p.trialDays) || 0,
    }));

    const entitlementPayload = entitlements
      .filter((e) => e.key)
      .map((e) => ({
        key: e.key,
        ruleType: e.ruleType,
        valueNumeric: e.ruleType === "numeric" ? (e.valueNumeric ? parseInt(e.valueNumeric) : null) : null,
        valueBoolean: e.ruleType === "boolean" ? e.valueBoolean : null,
        valueList:
          e.ruleType === "multi_select" || e.ruleType === "tier"
            ? e.valueList
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean)
            : null,
      }));

    try {
      if (isEdit) {
        const payload: UpdatePlanPayload = {
          name,
          description: description || null,
          status: status as "active" | "draft" | "archived",
          app: appId === "all" ? null : appId,
          showOnLandingPage: showOnLanding,
          isDefault,
          sortOrder: parseInt(sortOrder) || 0,
          prices: pricePayload,
          entitlements: entitlementPayload,
        };
        await updatePlanAction(plan.id, payload);
      } else {
        const payload: CreatePlanPayload = {
          name,
          slug,
          description: description || null,
          status: status as "active" | "draft" | "archived",
          app: appId === "all" ? null : appId,
          showOnLandingPage: showOnLanding,
          isDefault,
          sortOrder: parseInt(sortOrder) || 0,
          prices: pricePayload,
          entitlements: entitlementPayload,
        };
        await createPlanAction(payload);
      }
      router.push("/platform/plans");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* General */}
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Pro" required />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="pro"
                disabled={isEdit}
                required={!isEdit}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sort order</Label>
              <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>App</Label>
            <Select value={appId} onValueChange={setAppId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All apps (platform plan)</SelectItem>
                {APP_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {APP_META[id].icon} {APP_META[id].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-6 pt-2">
            <div className="flex items-center gap-2">
              <Switch checked={showOnLanding} onCheckedChange={setShowOnLanding} />
              <Label>Show on landing page</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={isDefault} onCheckedChange={setIsDefault} />
              <Label>Default plan</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Pricing</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addPrice} className="gap-1">
            <Plus className="size-3.5" /> Add price
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {prices.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">No prices. This plan will be free.</p>
          )}
          {prices.map((price, idx) => (
            <div key={idx} className="flex items-end gap-3">
              <div className="w-24 space-y-1">
                <Label className="text-xs">Currency</Label>
                <Select value={price.currency} onValueChange={(v) => updatePrice(idx, "currency", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-28 space-y-1">
                <Label className="text-xs">Interval</Label>
                <Select value={price.interval} onValueChange={(v) => updatePrice(idx, "interval", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INTERVALS.map((i) => (
                      <SelectItem key={i} value={i}>
                        {i}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={price.amount}
                  onChange={(e) => updatePrice(idx, "amount", e.target.value)}
                />
              </div>
              <div className="w-20 space-y-1">
                <Label className="text-xs">Trial days</Label>
                <Input
                  type="number"
                  min="0"
                  value={price.trialDays}
                  onChange={(e) => updatePrice(idx, "trialDays", e.target.value)}
                />
              </div>
              <Button type="button" size="icon" variant="ghost" onClick={() => removePrice(idx)}>
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Entitlements */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Entitlements</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addEntitlement} className="gap-1">
            <Plus className="size-3.5" /> Add entitlement
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {entitlements.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">No entitlements configured.</p>
          )}
          {entitlements.map((ent, idx) => (
            <div key={idx} className="flex items-end gap-3 rounded-lg border p-3">
              <div className="w-48 space-y-1">
                <Label className="text-xs">Key</Label>
                <Select value={ent.key} onValueChange={(v) => updateEntitlement(idx, "key", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select…" />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_ENTITLEMENT_KEYS.map((k) => (
                      <SelectItem key={k} value={k}>
                        {ENTITLEMENT_LABELS[k] ?? k}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-32 space-y-1">
                <Label className="text-xs">Type</Label>
                <Select value={ent.ruleType} onValueChange={(v) => updateEntitlement(idx, "ruleType", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="numeric">Numeric</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="multi_select">Multi-select</SelectItem>
                    <SelectItem value="tier">Tier</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Value</Label>
                {ent.ruleType === "numeric" && (
                  <Input
                    type="number"
                    value={ent.valueNumeric}
                    onChange={(e) => updateEntitlement(idx, "valueNumeric", e.target.value)}
                    placeholder="-1 for unlimited"
                  />
                )}
                {ent.ruleType === "boolean" && (
                  <div className="flex h-9 items-center">
                    <Switch
                      checked={ent.valueBoolean}
                      onCheckedChange={(v) => updateEntitlement(idx, "valueBoolean", v)}
                    />
                  </div>
                )}
                {(ent.ruleType === "multi_select" || ent.ruleType === "tier") && (
                  <Input
                    value={ent.valueList}
                    onChange={(e) => updateEntitlement(idx, "valueList", e.target.value)}
                    placeholder="Comma-separated values"
                  />
                )}
              </div>
              <Button type="button" size="icon" variant="ghost" onClick={() => removeEntitlement(idx)}>
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Separator />

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.push("/platform/plans")}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving…" : isEdit ? "Update plan" : "Create plan"}
        </Button>
      </div>
    </form>
  );
}
