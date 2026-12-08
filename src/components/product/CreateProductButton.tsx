"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CapacityGate } from "@/components/subscription/EntitlementProvider";
import { UpgradePrompt } from "@/components/subscription/UpgradePrompt";
import { ENTITLEMENT_KEYS } from "@/lib/api/subscription/constants";
import { PRODUCT_ROUTES } from "@/lib/api/product/constants";

export function CreateProductButton() {
  return (
    <CapacityGate entitlement={ENTITLEMENT_KEYS.MAX_PRODUCTS} fallback={<UpgradePrompt message="You've reached your product limit." />}>
      <Button asChild>
        <Link href={PRODUCT_ROUTES.create}>
          <Plus /> New product
        </Link>
      </Button>
    </CapacityGate>
  );
}
