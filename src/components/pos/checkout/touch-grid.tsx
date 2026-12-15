"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Package, Star } from "lucide-react";
import type { Product } from "@/lib/api/product/types";
import { availableStock, primaryImage } from "@/lib/api/product/types";

interface TouchGridProps {
  products: Product[];
  onSelect: (product: Product) => void;
}

export function TouchGrid({ products, onSelect }: TouchGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Map<string, string>();
    for (const p of products) {
      if (p.category) {
        cats.set(p.category.id, p.category.name);
      }
    }
    return Array.from(cats.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.isActive !== false);
    if (selectedCategory) {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }
    const favourites = list.filter((p) => (p as any).posFavourite);
    const rest = list.filter((p) => !(p as any).posFavourite);
    return [...favourites, ...rest];
  }, [products, selectedCategory]);

  return (
    <div className="flex flex-col gap-3 h-full min-h-0">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
        <Button
          variant={selectedCategory === null ? "default" : "outline"}
          size="sm"
          className="shrink-0 min-h-[44px]"
          onClick={() => setSelectedCategory(null)}
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? "default" : "outline"}
            size="sm"
            className="shrink-0 min-h-[44px]"
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </Button>
        ))}
      </div>

      {selectedCategory && (
        <div className="flex items-center gap-1 text-sm text-muted-foreground shrink-0">
          <button type="button" className="hover:underline" onClick={() => setSelectedCategory(null)}>
            All
          </button>
          <ChevronRight className="size-3" />
          <span>{categories.find((c) => c.id === selectedCategory)?.name}</span>
        </div>
      )}

      <div className="flex-1 overflow-auto min-h-0">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => {
            const img = primaryImage(product);
            const stock = availableStock(product);
            return (
              <button
                key={product.id}
                type="button"
                className="flex flex-col items-center gap-1 rounded-lg border p-3 text-center hover:border-primary hover:bg-accent/50 transition-colors min-h-[110px]"
                onClick={() => onSelect(product)}
              >
                {img ? (
                  <img
                    src={img.url}
                    alt={product.name}
                    className="size-12 rounded object-cover"
                  />
                ) : (
                  <div className="size-12 rounded bg-muted flex items-center justify-center">
                    <Package className="size-5 text-muted-foreground" />
                  </div>
                )}
                <span className="text-xs font-medium line-clamp-2 leading-tight">{product.name}</span>
                <span className="text-xs text-muted-foreground">Rs. {Number(product.sellingPrice).toFixed(0)}</span>
                <div className="flex items-center gap-1">
                  {(product as any).posFavourite && <Star className="size-3 text-yellow-500 fill-yellow-500" />}
                  <Badge variant={stock > 0 ? "secondary" : "destructive"} className="text-[10px] px-1 py-0">
                    {stock > 0 ? stock : "Out"}
                  </Badge>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="col-span-full text-center text-sm text-muted-foreground py-8">No products found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
