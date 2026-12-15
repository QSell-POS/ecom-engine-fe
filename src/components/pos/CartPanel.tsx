"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Trash2, Plus, Minus } from "lucide-react";
import type { CartItem } from "./pos-types";

interface CartPanelProps {
  items: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onUpdateDiscount: (index: number, discount: number) => void;
  onRemove: (index: number) => void;
}

export function CartPanel({ items, onUpdateQuantity, onUpdateDiscount, onRemove }: CartPanelProps) {
  return (
    <Card className="flex flex-col min-h-0">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="size-4" />
          Cart ({items.length} items)
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        {items.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Search or scan to add items.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={item.productId + "-" + index} className="flex items-start gap-2 border-b pb-3 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.name}</p>
                  {item.variantLabel && (
                    <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Rs. {item.unitPrice.toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-7"
                    onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    <Minus className="size-3" />
                  </Button>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => onUpdateQuantity(index, Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-12 h-7 text-center text-sm px-1"
                    min={1}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-7"
                    onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                  >
                    <Plus className="size-3" />
                  </Button>
                </div>
                <div className="text-right shrink-0 w-20">
                  <p className="font-medium text-sm">
                    Rs. {(item.quantity * item.unitPrice - item.discountAmount).toFixed(2)}
                  </p>
                  {item.discountAmount > 0 && (
                    <p className="text-xs text-green-600">-Rs. {item.discountAmount.toFixed(2)}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-destructive"
                  onClick={() => onRemove(index)}
                >
                  <Trash2 className="size-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
