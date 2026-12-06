"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Eye, EyeOff, Loader2, Shield, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { GatewayEnvironment, PaymentGateway, StorePaymentConfigView } from "@/lib/api/payment-settings/types";
import {
  createPaymentSettingAction,
  deletePaymentSettingAction,
  updatePaymentSettingAction,
} from "@/lib/api/payment-settings/action";

type GatewayInfo = {
  id: PaymentGateway;
  name: string;
  description: string;
  fields: { key: "secretKey" | "merchantCode"; label: string; placeholder: string; required: boolean }[];
};

const GATEWAYS: GatewayInfo[] = [
  {
    id: "esewa",
    name: "eSewa",
    description: "Accept payments via eSewa ePay. Customers are redirected to eSewa to complete the payment.",
    fields: [
      { key: "merchantCode", label: "Product Code / Merchant Code", placeholder: "EPAYTEST", required: false },
      { key: "secretKey", label: "Secret Key", placeholder: "Enter your eSewa secret key", required: true },
    ],
  },
  {
    id: "khalti",
    name: "Khalti",
    description: "Accept payments via Khalti ePayment. Customers are redirected to Khalti to complete the payment.",
    fields: [
      { key: "secretKey", label: "Secret Key", placeholder: "Enter your Khalti secret key", required: true },
    ],
  },
];

function GatewayCard({
  gateway,
  config,
}: {
  gateway: GatewayInfo;
  config: StorePaymentConfigView | undefined;
}) {
  const router = useRouter();
  const [showKey, setShowKey] = useState(false);
  const [secretKey, setSecretKey] = useState("");
  const [merchantCode, setMerchantCode] = useState(config?.merchantCode ?? "");
  const [environment, setEnvironment] = useState<GatewayEnvironment>(
    (config?.environment as GatewayEnvironment) ?? "sandbox",
  );
  const [isSaving, startSaving] = useTransition();
  const [isDeleting, startDeleting] = useTransition();
  const [isToggling, startToggling] = useTransition();
  const isConfigured = !!config;

  function onSave() {
    startSaving(async () => {
      try {
        if (isConfigured) {
          const payload: Record<string, unknown> = { id: config.id, environment };
          if (secretKey) payload.secretKey = secretKey;
          if (gateway.fields.some((f) => f.key === "merchantCode")) payload.merchantCode = merchantCode || undefined;
          const result = await updatePaymentSettingAction(payload as never);
          if (!result?.data) {
            toast.error(result?.serverError ?? "Could not update the configuration.");
            return;
          }
          toast.success(`${gateway.name} configuration updated`);
        } else {
          if (!secretKey) {
            toast.error("Please enter the secret key.");
            return;
          }
          const payload: Record<string, unknown> = {
            gateway: gateway.id,
            secretKey,
            environment,
          };
          if (merchantCode) payload.merchantCode = merchantCode;
          const result = await createPaymentSettingAction(payload as never);
          if (!result?.data) {
            toast.error(result?.serverError ?? "Could not save the configuration.");
            return;
          }
          toast.success(`${gateway.name} configured successfully`);
        }
        setSecretKey("");
        setShowKey(false);
        router.refresh();
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  function onToggle(active: boolean) {
    if (!config) return;
    startToggling(async () => {
      const result = await updatePaymentSettingAction({ id: config.id, isActive: active });
      if (!result?.data) {
        toast.error(result?.serverError ?? "Could not toggle the gateway.");
        return;
      }
      toast.success(`${gateway.name} ${active ? "enabled" : "disabled"}`);
      router.refresh();
    });
  }

  function onDelete() {
    if (!config) return;
    startDeleting(async () => {
      const result = await deletePaymentSettingAction({ id: config.id });
      if (!result?.data) {
        toast.error(result?.serverError ?? "Could not remove the configuration.");
        return;
      }
      toast.success(`${gateway.name} configuration removed`);
      setSecretKey("");
      setMerchantCode("");
      setEnvironment("sandbox");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              {gateway.name}
              {isConfigured && config.isActive && <Badge variant="default">Active</Badge>}
              {isConfigured && !config.isActive && <Badge variant="secondary">Disabled</Badge>}
            </CardTitle>
            <CardDescription>{gateway.description}</CardDescription>
          </div>
          {isConfigured && (
            <Switch
              checked={config.isActive}
              onCheckedChange={onToggle}
              disabled={isToggling}
              aria-label={`Toggle ${gateway.name}`}
            />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {isConfigured && (
          <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
            <Shield className="size-4 text-emerald-600" />
            <span>Key configured</span>
            <span className="font-mono text-muted-foreground">{config.secretKeyHint}</span>
          </div>
        )}

        {gateway.fields.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`${gateway.id}-${field.key}`}>{field.label}</Label>
            {field.key === "secretKey" ? (
              <div className="relative">
                <Input
                  id={`${gateway.id}-${field.key}`}
                  type={showKey ? "text" : "password"}
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder={isConfigured ? "Enter a new key to replace" : field.placeholder}
                  autoComplete="off"
                  className="pr-10 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            ) : (
              <Input
                id={`${gateway.id}-${field.key}`}
                value={merchantCode}
                onChange={(e) => setMerchantCode(e.target.value)}
                placeholder={field.placeholder}
                autoComplete="off"
              />
            )}
          </div>
        ))}

        <div className="space-y-1.5">
          <Label htmlFor={`${gateway.id}-env`}>Environment</Label>
          <Select value={environment} onValueChange={(v) => setEnvironment(v as GatewayEnvironment)}>
            <SelectTrigger id={`${gateway.id}-env`} className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sandbox">Sandbox (testing)</SelectItem>
              <SelectItem value="production">Production (live)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3 border-t pt-4">
          <Button
            onClick={onSave}
            disabled={isSaving || (!secretKey && !isConfigured)}
          >
            {isSaving ? <Loader2 className="animate-spin" /> : <Check className="size-4" />}
            {isConfigured ? "Update" : "Save configuration"}
          </Button>

          {isConfigured && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="size-4" />
                  Remove
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove {gateway.name} configuration?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will delete the stored secret key and disable {gateway.name} payments for your store.
                    Customers will no longer see {gateway.name} as a payment option at checkout.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onDelete} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    {isDeleting && <Loader2 className="animate-spin" />}
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function PaymentSettingsForm({ configs }: { configs: StorePaymentConfigView[] }) {
  const configMap = new Map(configs.map((c) => [c.gateway, c]));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Cash on Delivery</CardTitle>
          <CardDescription>
            Customers pay when their order arrives. No gateway configuration needed — COD is always
            available as a payment option at checkout.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
            <Check className="size-4 text-emerald-600" />
            <span>Always enabled</span>
          </div>
        </CardContent>
      </Card>

      {GATEWAYS.map((gw) => (
        <GatewayCard key={gw.id} gateway={gw} config={configMap.get(gw.id)} />
      ))}
    </div>
  );
}
