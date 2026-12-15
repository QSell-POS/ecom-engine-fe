import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getReturnPolicy, getRegisters } from "@/lib/api/pos/service";
import { ReturnPolicyForm } from "@/components/pos/ReturnPolicyForm";
import { RegistersSettings } from "@/components/pos/RegistersSettings";
import { PaymentMethodsSettings } from "@/components/pos/settings/PaymentMethodsSettings";
import { ReceiptSettings } from "@/components/pos/settings/ReceiptSettings";
import { ShiftSettings } from "@/components/pos/settings/ShiftSettings";
import { IrdSettings } from "@/components/pos/settings/IrdSettings";
import { LoyaltySettings } from "@/components/pos/settings/LoyaltySettings";
import { CreditSettings } from "@/components/pos/settings/CreditSettings";
import { AlertSettings } from "@/components/pos/settings/AlertSettings";

export const metadata: Metadata = { title: "POS Settings" };

export default async function PosSettingsPage() {
  const denied = await denyUnless("pos:manage");
  if (denied) return denied;

  const [policy, registers] = await Promise.all([getReturnPolicy(), getRegisters()]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16 space-y-8">
      <PageHeader title="POS Settings" description="Register config, payment methods, receipt layout, return policy, shift and IRD settings." />
      <RegistersSettings registers={registers} />
      <PaymentMethodsSettings />
      <ReceiptSettings />
      <ReturnPolicyForm policy={policy} />
      <ShiftSettings />
      <LoyaltySettings />
      <CreditSettings />
      <IrdSettings />
      <AlertSettings />
    </div>
  );
}
