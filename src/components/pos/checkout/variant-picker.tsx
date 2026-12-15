"use client";

import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product, ProductAttribute } from "@/lib/api/product/types";

export interface VariantChoice {
  id: string;
  label: string;
  price?: number;
  sku?: string;
}

interface VariantPickerProps {
  product: Product | null;
  open: boolean;
  onSelect: (variant: VariantChoice) => void;
  onClose: () => void;
}

export function VariantPicker({ product, open, onSelect, onClose }: VariantPickerProps) {
  const attributes = product?.attributes ?? [];
  const [selections, setSelections] = useState<Record<string, string>>({});

  const allCombinations = useMemo(() => {
    if (!attributes.length) return [];
    return generateCombinations(attributes);
  }, [attributes]);

  function handleSelectValue(attrName: string, value: string) {
    const updated = { ...selections, [attrName]: value };
    setSelections(updated);

    if (Object.keys(updated).length === attributes.length) {
      const label = attributes.map((a) => updated[a.name]).join(" / ");
      const combo = allCombinations.find(
        (c) => attributes.every((a) => c[a.name] === updated[a.name]),
      );
      onSelect({
        id: combo ? comboId(combo, product!.id) : `${product!.id}-${label}`,
        label,
        price: undefined,
        sku: undefined,
      });
      setSelections({});
    }
  }

  function handleClose() {
    setSelections({});
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{product?.name ?? "Select Variant"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {attributes.map((attr) => (
            <div key={attr.name} className="space-y-2">
              <p className="text-sm font-medium">{attr.name}</p>
              <div className="flex flex-wrap gap-2">
                {attr.values.map((value) => (
                  <Button
                    key={value}
                    variant={selections[attr.name] === value ? "default" : "outline"}
                    size="sm"
                    className="min-h-[44px] min-w-[44px]"
                    onClick={() => handleSelectValue(attr.name, value)}
                  >
                    {value}
                  </Button>
                ))}
              </div>
            </div>
          ))}
          {attributes.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No variants available.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function generateCombinations(attributes: ProductAttribute[]): Record<string, string>[] {
  if (attributes.length === 0) return [{}];
  const [first, ...rest] = attributes;
  const restCombos = generateCombinations(rest);
  const result: Record<string, string>[] = [];
  for (const value of first.values) {
    for (const combo of restCombos) {
      result.push({ [first.name]: value, ...combo });
    }
  }
  return result;
}

function comboId(combo: Record<string, string>, productId: string): string {
  return `${productId}-${Object.values(combo).join("-")}`;
}
