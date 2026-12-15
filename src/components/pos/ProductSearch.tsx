"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import type { Product } from "@/lib/api/product/types";

interface ProductSearchProps {
  products: Product[];
  onSelect: (product: Product) => void;
}

export function ProductSearch({ products, onSelect }: ProductSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = query.length > 0
    ? products.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          p.barcode?.toLowerCase() === q
        );
      })
    : [];

  const handleSelect = useCallback(
    (product: Product) => {
      onSelect(product);
      setQuery("");
      setOpen(false);
      inputRef.current?.focus();
    },
    [onSelect],
  );

  useEffect(() => {
    if (query.length > 0 && filtered.length === 1 && filtered[0].barcode?.toLowerCase() === query.toLowerCase()) {
      handleSelect(filtered[0]);
    }
  }, [query, filtered, handleSelect]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search by name, SKU, or scan barcode..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => query.length > 0 && setOpen(true)}
          className="pl-10"
          autoFocus
        />
      </div>
      {open && filtered.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-lg max-h-80 overflow-auto">
          {filtered.slice(0, 20).map((product) => (
            <button
              key={product.id}
              type="button"
              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-accent transition-colors"
              onClick={() => handleSelect(product)}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {product.sku && <span>SKU: {product.sku}</span>}
                  {product.barcode && <span className="ml-2">Barcode: {product.barcode}</span>}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-medium">Rs. {Number(product.sellingPrice).toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">
                  Stock: {product.inventory ? Math.max(0, product.inventory.quantityOnHand - product.inventory.quantityReserved) : 0}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
      {open && query.length > 0 && filtered.length === 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-4 text-center text-sm text-muted-foreground shadow-lg">
          No products found for &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
