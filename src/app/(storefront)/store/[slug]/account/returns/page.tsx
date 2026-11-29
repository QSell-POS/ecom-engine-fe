import type { Metadata } from "next";
import { ReturnsView } from "@/components/storefront/pages/AccountViews";

export const metadata: Metadata = { title: "Returns & exchanges", robots: { index: false } };

export default function Page() {
  return <ReturnsView />;
}
