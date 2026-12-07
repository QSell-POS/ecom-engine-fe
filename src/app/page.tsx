import type { Metadata } from "next";
import { LandingPage } from "./_landing";
import { getPublicPlans } from "@/lib/api/subscription/service";

export const metadata: Metadata = {
  title: "EcomEngine — Run your store, your way",
  description: "Full e-commerce admin dashboard and storefront builder. Products, orders, chat, reviews, themes — all in one place.",
};

export default async function RootPage() {
  const plans = await getPublicPlans().catch(() => []);
  return <LandingPage plans={plans} />;
}
