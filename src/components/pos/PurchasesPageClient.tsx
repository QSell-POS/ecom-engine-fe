"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/api/product/types";
import type { PosPurchase } from "@/lib/api/pos/types";
import { PurchasesList } from "./PurchasesList";
import { PurchaseForm } from "./PurchaseForm";

interface PurchasesPageClientProps {
  purchases: PosPurchase[];
  products: Product[];
}

export function PurchasesPageClient({ purchases, products }: PurchasesPageClientProps) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="size-4 mr-2" />
          {showForm ? "Cancel" : "New Purchase"}
        </Button>
      </div>
      {showForm && <PurchaseForm products={products} />}
      <PurchasesList purchases={purchases} />
    </div>
  );
}
