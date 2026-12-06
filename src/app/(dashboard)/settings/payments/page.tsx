import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { PaymentSettingsForm } from "@/components/payment/PaymentSettingsForm";
import { getPaymentSettings } from "@/lib/api/payment-settings/service";

export const metadata: Metadata = { title: "Payment settings" };

export default async function PaymentSettingsPage() {
  const configs = await getPaymentSettings().catch(() => []);

  return (
    <>
      <PageHeader
        title="Payment settings"
        description="Configure which payment methods your customers can use at checkout. Secret keys are encrypted at rest and never shown in full."
      />
      <PaymentSettingsForm configs={configs} />
    </>
  );
}
