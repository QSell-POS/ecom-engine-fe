import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResultView } from "@/components/storefront/pages/PaymentResultView";

export const metadata: Metadata = { title: "Payment result", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <PaymentResultView />
    </Suspense>
  );
}
