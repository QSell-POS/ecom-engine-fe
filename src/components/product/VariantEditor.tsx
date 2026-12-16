"use client";

import { useState } from "react";
import { Plus, Trash2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { ProductVariant, ProductAttribute } from "@/lib/api/product/types";
import type { ProductVariantPayload } from "@/lib/api/product/dto";

export type VariantAttribute = { name: string; values: string[] };
export type VariantDraft = {
  id?: string;
  sku: string;
  barcode: string;
  sellingPrice: string;
  costPrice: string;
  image: string;
  enabled: boolean;
  attributeCombo: Record<string, string>;
};

function generateCombinations(attributes: VariantAttribute[]): Record<string, string>[] {
  if (attributes.length === 0) return [];
  const [first, ...rest] = attributes;
  if (rest.length === 0) return first.values.map((v) => ({ [first.name]: v }));
  const sub = generateCombinations(rest);
  return first.values.flatMap((v) => sub.map((combo) => ({ [first.name]: v, ...combo })));
}

function comboLabel(variant: VariantDraft): string {
  const values = Object.values(variant.attributeCombo);
  return values.length ? values.join(" / ") : variant.sku || "Variant";
}

function AttributeBuilder({
  attributes,
  onChange,
}: {
  attributes: VariantAttribute[];
  onChange: (attrs: VariantAttribute[]) => void;
}) {
  const [newValue, setNewValue] = useState<Record<number, string>>({});

  function addAttribute() {
    onChange([...attributes, { name: "", values: [] }]);
  }

  function removeAttribute(index: number) {
    onChange(attributes.filter((_, i) => i !== index));
  }

  function updateName(index: number, name: string) {
    const updated = [...attributes];
    updated[index] = { ...updated[index], name };
    onChange(updated);
  }

  function addValue(index: number) {
    const val = (newValue[index] ?? "").trim();
    if (!val || !attributes[index]?.name.trim() || attributes[index].values.includes(val)) return;
    const updated = [...attributes];
    updated[index] = { ...updated[index], values: [...updated[index].values, val] };
    onChange(updated);
    setNewValue({ ...newValue, [index]: "" });
  }

  function removeValue(attrIndex: number, valIndex: number) {
    const updated = [...attributes];
    updated[attrIndex] = { ...updated[attrIndex], values: updated[attrIndex].values.filter((_, i) => i !== valIndex) };
    onChange(updated);
  }

  return (
    <div className="space-y-4">
      {attributes.map((attr, i) => (
        <div key={i} className="space-y-3 rounded-md border p-4">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Attribute name (e.g. Color, Size)"
              value={attr.name}
              onChange={(e) => updateName(i, e.target.value)}
              className="flex-1"
            />
            <Button type="button" variant="ghost" size="icon" aria-label="Remove attribute" onClick={() => removeAttribute(i)}>
              <Trash2 className="size-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {attr.values.map((val, vi) => (
              <Badge key={vi} variant="secondary" className="gap-1">
                {val}
                <button type="button" onClick={() => removeValue(i, vi)} className="ml-1 hover:text-destructive" aria-label={`Remove ${val}`}>
                  &times;
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add value"
              value={newValue[i] ?? ""}
              onChange={(e) => setNewValue({ ...newValue, [i]: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addValue(i); } }}
              className="flex-1"
            />
            <Button type="button" variant="outline" size="sm" onClick={() => addValue(i)}>
              Add
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addAttribute} className="w-full">
        <Plus className="mr-2 size-4" /> Add attribute
      </Button>
    </div>
  );
}

/** Derives option definitions from existing variants when the product has no attributes saved. */
function deriveAttributes(variants?: ProductVariant[]): VariantAttribute[] {
  const attrs: VariantAttribute[] = [];
  for (const variant of variants ?? []) {
    for (const [name, value] of Object.entries(variant.attributeValues ?? {})) {
      const existing = attrs.find((a) => a.name === name);
      if (existing) {
        if (!existing.values.includes(value)) existing.values.push(value);
      } else {
        attrs.push({ name, values: [value] });
      }
    }
  }
  return attrs;
}

export function VariantEditor({
  existingVariants,
  attributes: initialAttributes,
  onVariantsChange,
}: {
  existingVariants?: ProductVariant[];
  attributes?: ProductAttribute[];
  onVariantsChange?: (variants: VariantDraft[], attributes: VariantAttribute[], isVariable: boolean) => void;
}) {
  const [isVariable, setIsVariable] = useState((existingVariants?.length ?? 0) > 0);
  const [attrs, setAttrs] = useState<VariantAttribute[]>(() => {
    const saved = (initialAttributes ?? []).filter((a) => a.name && a.values.length > 0).map((a) => ({ name: a.name, values: [...a.values] }));
    return saved.length ? saved : deriveAttributes(existingVariants);
  });
  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (existingVariants?.length) {
      return existingVariants.map((v) => ({
        id: v.id,
        sku: v.sku ?? "",
        barcode: v.barcode ?? "",
        sellingPrice: v.sellingPrice ?? "",
        costPrice: v.costPrice ?? "",
        image: v.image ?? "",
        enabled: v.status !== "archived",
        attributeCombo: v.attributeValues ?? {},
      }));
    }
    const initialAttrs = (initialAttributes ?? []).filter((a) => a.name && a.values.length > 0);
    return generateCombinations(initialAttrs).map((combo) => ({
      sku: "",
      barcode: "",
      sellingPrice: "",
      costPrice: "",
      image: "",
      enabled: true,
      attributeCombo: combo,
    }));
  });
  const [previewOpen, setPreviewOpen] = useState(false);

  function handleToggle(checked: boolean) {
    setIsVariable(checked);
    onVariantsChange?.(checked ? variants : [], attrs, checked);
  }

  function handleAttrsChange(newAttrs: VariantAttribute[]) {
    setAttrs(newAttrs);
    const valid = newAttrs.filter((a) => a.name.trim() && a.values.length > 0);
    const combos = generateCombinations(valid);
    const newVariants = combos.map((combo) => {
      const existing = variants.find(
        (v) => Object.entries(combo).every(([k, val]) => v.attributeCombo[k] === val),
      );
      return existing ?? { sku: "", barcode: "", sellingPrice: "", costPrice: "", image: "", enabled: true, attributeCombo: combo };
    });
    setVariants(newVariants);
    onVariantsChange?.(newVariants, newAttrs, isVariable);
  }

  function updateVariant(index: number, field: keyof VariantDraft, value: string | boolean) {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
    onVariantsChange?.(updated, attrs, isVariable);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Variants</CardTitle>
          <div className="flex items-center gap-2">
            <Label htmlFor="variant-toggle" className="text-sm text-muted-foreground">
              This product has variants
            </Label>
            <Switch id="variant-toggle" checked={isVariable} onCheckedChange={handleToggle} />
          </div>
        </div>
      </CardHeader>
      {isVariable && (
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm font-medium">Attributes</h3>
            <AttributeBuilder attributes={attrs} onChange={handleAttrsChange} />
          </div>

          {variants.length > 0 && (
            <Collapsible open={previewOpen} onOpenChange={setPreviewOpen}>
              <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-medium" type="button">
                <span>{variants.length} variant{variants.length !== 1 ? "s" : ""} generated</span>
                <ChevronDown className={cn("size-4 transition-transform", previewOpen && "rotate-180")} />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
                  {variants.map((variant, i) => (
                    <div key={variant.id ?? i} className="space-y-2 rounded-md border p-3">
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={variant.enabled}
                          onCheckedChange={(v) => updateVariant(i, "enabled", v)}
                          aria-label={`Enable ${comboLabel(variant)}`}
                        />
                        <span className="min-w-[120px] text-sm font-medium">{comboLabel(variant)}</span>
                        <Input
                          placeholder="SKU"
                          aria-label="Variant SKU"
                          value={variant.sku}
                          onChange={(e) => updateVariant(i, "sku", e.target.value)}
                          className="w-32"
                        />
                        <Input
                          placeholder="Price"
                          aria-label="Variant price"
                          inputMode="decimal"
                          value={variant.sellingPrice}
                          onChange={(e) => updateVariant(i, "sellingPrice", e.target.value)}
                          className="w-28"
                        />
                        <Input
                          placeholder="Barcode"
                          aria-label="Variant barcode"
                          value={variant.barcode}
                          onChange={(e) => updateVariant(i, "barcode", e.target.value)}
                          className="w-32"
                        />
                      </div>
                      <div className="flex items-center gap-3 pl-10">
                        <Input
                          placeholder="Cost price (optional)"
                          aria-label="Variant cost price"
                          inputMode="decimal"
                          value={variant.costPrice}
                          onChange={(e) => updateVariant(i, "costPrice", e.target.value)}
                          className="w-36"
                        />
                        <Input
                          placeholder="Image URL (optional)"
                          aria-label="Variant image URL"
                          value={variant.image}
                          onChange={(e) => updateVariant(i, "image", e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export function toVariantPayload(variants: VariantDraft[]): ProductVariantPayload[] {
  return variants.map((variant) => ({
    ...(variant.id ? { id: variant.id } : {}),
    sku: variant.sku.trim() || Object.values(variant.attributeCombo).join("-"),
    ...(variant.barcode.trim() ? { barcode: variant.barcode.trim() } : {}),
    ...(variant.sellingPrice.trim() ? { sellingPrice: variant.sellingPrice.trim() } : {}),
    ...(variant.costPrice.trim() ? { costPrice: variant.costPrice.trim() } : {}),
    ...(variant.image.trim() ? { image: variant.image.trim() } : {}),
    variantName: Object.values(variant.attributeCombo).join(" / ") || variant.sku.trim() || undefined,
    attributeValues: variant.attributeCombo,
    status: variant.enabled ? "active" : "archived",
  }));
}
