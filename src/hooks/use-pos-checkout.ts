"use client";

import { useState, useMemo, useCallback } from "react";
import type { Product } from "@/lib/api/product/types";
import type { CartItem } from "@/components/pos/pos-types";

export interface CartItemExtended extends CartItem {
  note?: string;
}

export function usePosCheckout() {
  const [items, setItems] = useState<CartItemExtended[]>([]);
  const [cartNote, setCartNote] = useState("");
  const [cartDiscount, setCartDiscount] = useState(0);

  const addItem = useCallback(
    (product: Product, variant?: { id: string; label: string; price?: number; sku?: string }) => {
      setItems((prev) => {
        const key = variant ? `${product.id}:${variant.id}` : product.id;
        const existing = prev.findIndex(
          (item) => item.productId === product.id && (item.productVariantId ?? null) === (variant?.id ?? null),
        );
        if (existing >= 0) {
          return prev.map((item, i) => (i === existing ? { ...item, quantity: item.quantity + 1 } : item));
        }
        const stock = product.inventory
          ? Math.max(0, product.inventory.quantityOnHand - product.inventory.quantityReserved)
          : 0;
        return [
          ...prev,
          {
            productId: product.id,
            productVariantId: variant?.id ?? null,
            name: product.name,
            variantLabel: variant?.label ?? null,
            sku: variant?.sku ?? product.sku,
            quantity: 1,
            unitPrice: variant?.price ?? Number(product.sellingPrice),
            discountAmount: 0,
            taxRate: 13,
            availableStock: stock,
            note: undefined,
          },
        ];
      });
    },
    [],
  );

  const updateQuantity = useCallback((index: number, quantity: number) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, quantity: Math.max(1, quantity) } : item)));
  }, []);

  const updateDiscount = useCallback((index: number, discount: number) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, discountAmount: discount } : item)));
  }, []);

  const removeItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const setLineNote = useCallback((index: number, note: string) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, note } : item)));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCartNote("");
    setCartDiscount(0);
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0), [items]);
  const discountTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.discountAmount, 0) + cartDiscount,
    [items, cartDiscount],
  );
  const total = useMemo(() => Math.max(0, Math.round((subtotal - discountTotal) * 100) / 100), [subtotal, discountTotal]);

  return {
    items,
    addItem,
    updateQuantity,
    updateDiscount,
    removeItem,
    setLineNote,
    clearCart,
    cartNote,
    setCartNote,
    cartDiscount,
    setCartDiscount,
    subtotal,
    discountTotal,
    total,
  };
}
