"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { PageHeader } from "@/components/common/PageHeader";
import { SwitchField, TextField } from "@/components/common/FormFields";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isPlanLimitError, getPlanLimitMessage } from "@/components/subscription/ServerErrorAlert";
import { UpgradePrompt } from "@/components/subscription/UpgradePrompt";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { createProductAction, updateProductAction } from "@/lib/api/product/action";
import { PRODUCT_ROUTES } from "@/lib/api/product/constants";
import { CreateProductSchema } from "@/lib/api/product/validation";
import type { Brand } from "@/lib/api/brand/types";
import type { Category } from "@/lib/api/category/types";
import type { Product } from "@/lib/api/product/types";
import { slugify } from "@/lib/slugify";
import type { PickedMedia } from "@/components/media/MediaPickerDialog";
import { ProductAttributesField, ProductBadgesField } from "./ProductOptionFields";
import { ProductMediaField } from "./ProductMediaField";
import { VariantEditor, toVariantPayload, type VariantDraft, type VariantAttribute } from "./VariantEditor";

type Input = z.input<typeof CreateProductSchema>;
type Output = z.output<typeof CreateProductSchema>;
type ProductFormReturn = ReturnType<typeof useForm<Input, unknown, Output>>;

const NONE = "__none";
const ADVANCED_FIELDS = ["slug", "hsCode", "badges", "attributes"];

/** The saved gallery in position order; position 0 is the primary image. */
function initialMedia(product?: Product): PickedMedia[] {
  return [...(product?.media ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((item) => ({ id: item.mediaId ?? item.media.id ?? "", url: item.media.url, alt: item.media.alt }))
    .filter((item) => item.id);
}

function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-md border bg-card p-6">
      <div className="mb-5 space-y-1">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <FieldGroup className="gap-5">{children}</FieldGroup>
    </section>
  );
}

function OptionSelect({
  form,
  name,
  label,
  placeholder,
  options,
}: {
  form: ProductFormReturn;
  name: "brandId" | "categoryId";
  label: string;
  placeholder: string;
  options: { id: string; name: string }[];
}) {
  return (
    <Field>
      <FieldLabel htmlFor={`field-${name}`}>{label}</FieldLabel>
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <Select
            value={(field.value as string) || NONE}
            onValueChange={(value) => field.onChange(value === NONE ? "" : value)}
          >
            <SelectTrigger id={`field-${name}`} className="w-full">
              <SelectValue>{options.find((o) => o.id === field.value)?.name ?? placeholder}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>{placeholder}</SelectItem>
              {options.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </Field>
  );
}


function AdvancedFields({ form }: { form: ProductFormReturn }) {
  return (
    <FieldGroup className="gap-5 border-t px-6 pt-5 pb-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          form={form}
          name="slug"
          label="URL handle"
          placeholder="canvas-weekender-bag"
        />
        <TextField form={form} name="hsCode" label="HS code" optional placeholder="4202.92" />
      </div>
      <Field>
        <FieldLabel>
          Badges <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          name="badges"
          control={form.control}
          render={({ field }) => <ProductBadgesField value={field.value ?? []} onChange={field.onChange} />}
        />
        <FieldDescription>Labels shown on product cards.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>
          Attributes <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          name="attributes"
          control={form.control}
          render={({ field, fieldState }) => {
            const rowErrors = fieldState.error as unknown as ({ name?: { message?: string }; values?: { message?: string } } | undefined)[] | undefined;
            return (
              <ProductAttributesField
                value={field.value ?? []}
                onChange={field.onChange}
                errors={Array.isArray(rowErrors) ? rowErrors.map((row) => row && { name: row.name?.message, values: row.values?.message }) : undefined}
              />
            );
          }}
        />
        <FieldDescription>Options shoppers choose between, like Color: Black, White or Size: S, M, L.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}

const CREATE_STEPS: { title: string; hint: string }[] = [
  { title: "Name", hint: "What are you selling?" },
  { title: "Simple or variants", hint: "One item or options like size and colour" },
  { title: "Price", hint: "Selling price and compare-at price" },
  { title: "SKU & barcode", hint: "How you identify this product" },
  { title: "Stock tracking", hint: "Starting quantity and low-stock alert" },
  { title: "Save", hint: "Review and create the product" },
  { title: "Optional advanced", hint: "Tracking, online listing, organization, handle, badges" },
];

const STEP_FIELDS: (keyof Input)[][] = [
  ["name"],
  [],
  ["sellingPrice", "compareAtPrice"],
  ["sku", "barcode"],
  ["initialQuantity", "stockAlert", "trackingMode"],
  [],
  ["slug", "hsCode", "badges", "attributes", "categoryId", "brandId", "isActive", "trackingMode"],
];

function CreateProductStepper({
  form,
  brands,
  categories,
  step,
  setStep,
  media,
  setMedia,
  variantsDirty,
  isVariable,
  variantDrafts,
  variantAttrs,
  onVariantsChange,
  product,
  isPending,
  watched,
}: {
  form: ProductFormReturn;
  brands: Brand[];
  categories: Category[];
  step: number;
  setStep: (step: number) => void;
  media: PickedMedia[];
  setMedia: (media: PickedMedia[]) => void;
  variantsDirty: boolean;
  isVariable: boolean;
  variantDrafts: VariantDraft[];
  variantAttrs: VariantAttribute[];
  onVariantsChange: (drafts: VariantDraft[], attrs: VariantAttribute[], variable: boolean) => void;
  product?: Product;
  isPending: boolean;
  watched: Partial<Input>;
}) {
  async function next() {
    const ok = await form.trigger(STEP_FIELDS[step] as Parameters<typeof form.trigger>[0]);
    if (ok) setStep(Math.min(step + 1, CREATE_STEPS.length - 1));
  }

  const stepCard = (index: number, title: string, description: string, children: ReactNode) => (
    <div hidden={step !== index}>
      <FormSection title={title} description={description}>
        {children}
      </FormSection>
    </div>
  );

  return (
    <div className="space-y-6">
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-7" aria-label="Product creation steps">
        {CREATE_STEPS.map((item, index) => {
          const reachable = index <= step;
          return (
            <li key={item.title}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => reachable && setStep(index)}
                className={`flex w-full items-start gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                  index === step
                    ? "border-primary bg-primary/5 text-foreground"
                    : reachable
                      ? "bg-card text-muted-foreground hover:bg-muted"
                      : "bg-muted/30 text-muted-foreground/60"
                }`}
              >
                <span
                  className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs ${
                    index === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </span>
                <span>
                  <span className="block font-medium">{item.title}</span>
                  <span className="hidden text-xs lg:block">{item.hint}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {stepCard(
        0,
        "1. Name your product",
        "Start with the name shoppers will see, plus a short description and photos.",
        <>
          <TextField
            form={form}
            name="name"
            label="Name"
            placeholder="e.g. Canvas weekender bag"
            onValueChange={(value) => {
              if (!form.getFieldState("slug").isDirty) form.setValue("slug", slugify(value));
            }}
          />
          <TextField form={form} name="description" label="Description" optional multiline />
          <Field>
            <FieldLabel>Images (optional)</FieldLabel>
            <ProductMediaField value={media} onChange={setMedia} />
            <FieldDescription>The first image is the main one, shown on product cards and at the top of the product page.</FieldDescription>
          </Field>
        </>,
      )}

      {stepCard(
        1,
        "2. Simple or variants?",
        "A simple product has one SKU. Turn on variants if shoppers choose options such as size or colour.",
        <VariantEditor
          existingVariants={product?.variants}
          attributes={product?.attributes ?? undefined}
          onVariantsChange={onVariantsChange}
        />,
      )}

      {stepCard(
        2,
        "3. Price",
        "Set the price shoppers pay. Compare-at price is optional and shows a crossed-out original price.",
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField form={form} name="sellingPrice" label="Price" inputMode="decimal" placeholder="0.00" />
          <TextField
            form={form}
            name="compareAtPrice"
            label="Compare-at price"
            optional
            inputMode="decimal"
            placeholder="0.00"
            description="Shown crossed out to indicate a sale."
          />
        </div>,
      )}

      {stepCard(
        3,
        "4. SKU & barcode",
        "SKU is how you and your staff identify the product. Barcode is optional, e.g. an ISBN, UPC or GTIN.",
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField form={form} name="sku" label="SKU" placeholder="BAG-001" />
          <TextField form={form} name="barcode" label="Barcode" optional placeholder="ISBN, UPC, GTIN…" />
        </div>,
      )}

      {stepCard(
        4,
        "5. Stock tracking",
        "Enter the quantity you have on hand now and an optional low-stock alert. Batch, serial, expiry and multi-warehouse tracking are opt-in features you can enable later in Settings.",
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            form={form}
            name="initialQuantity"
            label="Starting quantity"
            type="number"
            min={0}
            placeholder="0"
          />
          <TextField
            form={form}
            name="stockAlert"
            label="Low stock alert"
            optional
            type="number"
            min={0}
            placeholder="0"
            description="Flag the product when stock reaches this level."
          />
        </div>,
      )}

      {stepCard(
        5,
        "6. Save",
        "Review the essentials before creating the product.",
        <>
          <dl className="grid gap-3 rounded-md border bg-muted/30 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Name</dt>
              <dd className="font-medium">{watched.name || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Type</dt>
              <dd className="font-medium">
                {isVariable
                  ? `${variantsDirty ? variantDrafts.length : 0} variant${(variantsDirty ? variantDrafts.length : 0) === 1 ? "" : "s"}`
                  : "Simple product"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Price</dt>
              <dd className="font-medium">{watched.sellingPrice ? `Rs. ${watched.sellingPrice}` : "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">SKU</dt>
              <dd className="font-medium">{watched.sku || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Starting quantity</dt>
              <dd className="font-medium">{String(watched.initialQuantity ?? 0)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Images</dt>
              <dd className="font-medium">{media.length}</dd>
            </div>
          </dl>
          {isVariable && variantsDirty && variantAttrs.filter((a) => a.name.trim() && a.values.length > 0).length === 0 && (
            <p className="text-sm text-destructive">Add at least one attribute and value on step 2 to generate variants.</p>
          )}
        </>,
      )}

      {stepCard(
        6,
        "7. Optional advanced",
        "These can all be changed later.",
        <>
          <div className="space-y-1">
            <p className="text-sm font-medium">Variants</p>
            <p className="text-sm text-muted-foreground">
              {isVariable
                ? `${variantsDirty ? variantDrafts.length : product?.variants?.length ?? 0} variant(s) configured on step 2.`
                : "Simple product — one SKU, no variants."}
            </p>
          </div>
          <Field>
            <FieldLabel htmlFor="field-trackingMode">Inventory tracking</FieldLabel>
            <Controller
              name="trackingMode"
              control={form.control}
              render={({ field }) => (
                <Select value={field.value ?? "none"} onValueChange={field.onChange}>
                  <SelectTrigger id="field-trackingMode" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None — count stock only</SelectItem>
                    <SelectItem value="batch">Batch — track batches and manufacture/expiry dates</SelectItem>
                    <SelectItem value="serial">Serial — track individual unit serial numbers</SelectItem>
                    <SelectItem value="expiry">Expiry — track expiry dates (FEFO)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>
              Batch, serial and expiry tracking must also be enabled for this organization in Settings → Feature toggles.
              Warehouses are shared across products and managed from Inventory → Warehouses.
            </FieldDescription>
          </Field>
          <SwitchField
            form={form}
            name="isActive"
            label="List online"
            description="Active products can be seen and bought on your storefront."
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <OptionSelect form={form} name="categoryId" label="Category" placeholder="No category" options={categories} />
            <OptionSelect form={form} name="brandId" label="Brand" placeholder="No brand" options={brands} />
          </div>
          <AdvancedFields form={form} />
        </>,
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-card p-4">
        <Button type="button" variant="outline" disabled={step === 0 || isPending} onClick={() => setStep(Math.max(0, step - 1))}>
          Back
        </Button>
        <div className="flex flex-wrap gap-2">
          {step < CREATE_STEPS.length - 1 && (
            <Button type="button" onClick={next} disabled={isPending}>
              Next
            </Button>
          )}
          {(step === 5 || step === 6) ? (
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              Create product
            </Button>
          ) : step < CREATE_STEPS.length - 1 ? (
            <Button type="button" variant="ghost" onClick={() => setStep(CREATE_STEPS.length - 1)} disabled={isPending}>
              Skip to optional advanced
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ProductForm({
  brands,
  categories,
  product,
}: {
  brands: Brand[];
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<Input, unknown, Output>({
    resolver: zodResolver(CreateProductSchema),
    defaultValues: {
      name: product?.name ?? "",
      slug: product?.slug ?? "",
      description: product?.description ?? "",
      sku: product?.sku ?? "",
      barcode: product?.barcode ?? "",
      hsCode: product?.hsCode ?? "",
      sellingPrice: product?.sellingPrice ?? "",
      compareAtPrice: product?.compareAtPrice ?? "",
      stockAlert: product?.stockAlert ?? undefined,
      trackingMode: product?.trackingMode ?? "none",
      initialQuantity: product?.inventory?.quantityOnHand ?? undefined,
      attributes: product?.attributes ?? [],
      badges: product?.badges ?? [],
      brandId: product?.brandId ?? "",
      categoryId: product?.categoryId ?? "",
      isActive: product?.isActive ?? true,
    },
  });

  const [advancedOpen, setAdvancedOpen] = useState(false);
  const isCreate = !product;
  const [step, setStep] = useState(0);
  const watched = useWatch({ control: form.control }) as Partial<Input>;
  // Kept beside the form rather than in it: the field needs URLs for previews,
  // the API only the ordered ids.
  const [media, setMedia] = useState<PickedMedia[]>(() => initialMedia(product));
  const hadVariants = (product?.variants?.length ?? 0) > 0;
  const [isVariable, setIsVariable] = useState(hadVariants);
  const [variantsDirty, setVariantsDirty] = useState(false);
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);
  const [variantAttrs, setVariantAttrs] = useState<VariantAttribute[]>(() =>
    (product?.attributes ?? []).filter((a) => a.name && a.values.length > 0).map((a) => ({ name: a.name, values: [...a.values] })),
  );

  function onVariantsChange(drafts: VariantDraft[], attrs: VariantAttribute[], variable: boolean) {
    setVariantDrafts(drafts);
    setVariantAttrs(attrs);
    setVariantsDirty(true);
    setIsVariable(variable);
    if (variable) {
      const valid = attrs.filter((a) => a.name.trim() && a.values.length > 0);
      form.setValue("attributes", valid, { shouldDirty: true });
    }
  }

  function onSubmit(formValues: Output) {
    setSubmitError(null);
    const includeVariants = variantsDirty;
    const values = {
      ...formValues,
      mediaIds: media.map((item) => item.id),
      ...(includeVariants
        ? {
            variants: isVariable ? toVariantPayload(variantDrafts) : [],
            attributes: variantAttrs.filter((a) => a.name.trim() && a.values.length > 0),
          }
        : {}),
    };
    startTransition(async () => {
      const result = product
        ? await updateProductAction({ id: product.id, ...values })
        : await createProductAction(values);
      if (!result?.data?.product) {
        setSubmitError(result?.serverError ?? "Please review the highlighted fields.");
        return;
      }
      toast.success(product ? "Product saved" : "Product created", { description: values.name });
      // Back to the record in the products workspace.
      router.push(PRODUCT_ROUTES.detail(result.data.product.id));
      router.refresh();
    });
  }

  return (
    <form
      id="product-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit, (errors) => {
        setSubmitError(null);
        // Reveal collapsed fields that failed validation.
        if (ADVANCED_FIELDS.some((key) => key in errors)) setAdvancedOpen(true);
      })}
    >
      <PageHeader
        title={product ? product.name : "New product"}
        description={product ? `SKU ${product.sku}` : "Add a product to your catalog."}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href={PRODUCT_ROUTES.list}>{product ? "Discard" : "Cancel"}</Link>
            </Button>
            {!isCreate && (
              <Button type="submit" disabled={isPending}>
                {isPending && <Spinner />}
                Save
              </Button>
            )}
          </>
        }
      />

      {submitError && (
        isPlanLimitError(submitError) ? (
          <UpgradePrompt message={getPlanLimitMessage(submitError)} className="mb-6" />
        ) : (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>{product ? "Couldn't save this product" : "Couldn't create this product"}</AlertTitle>
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        )
      )}

      {isCreate ? (
        <CreateProductStepper
          form={form}
          brands={brands}
          categories={categories}
          step={step}
          setStep={setStep}
          media={media}
          setMedia={setMedia}
          variantsDirty={variantsDirty}
          isVariable={isVariable}
          variantDrafts={variantDrafts}
          variantAttrs={variantAttrs}
          onVariantsChange={onVariantsChange}
          product={product}
          isPending={isPending}
          watched={watched}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            <FormSection title="Details">
              <TextField
                form={form}
                name="name"
                label="Name"
                placeholder="e.g. Canvas weekender bag"
              />
              <TextField form={form} name="description" label="Description" optional multiline />
            </FormSection>

            <FormSection title="Images" description="The first image is the main one, shown on product cards and at the top of the product page.">
              <ProductMediaField value={media} onChange={setMedia} />
            </FormSection>

            <FormSection title="Pricing">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField form={form} name="sellingPrice" label="Price" inputMode="decimal" placeholder="0.00" />
                <TextField
                  form={form}
                  name="compareAtPrice"
                  label="Compare-at price"
                  optional
                  inputMode="decimal"
                  placeholder="0.00"
                  description="Shown crossed out to indicate a sale."
                />
              </div>
            </FormSection>

            <FormSection title="Inventory">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField form={form} name="sku" label="SKU" placeholder="BAG-001" />
                <TextField form={form} name="barcode" label="Barcode" optional placeholder="ISBN, UPC, GTIN…" />
                <TextField
                  form={form}
                  name="initialQuantity"
                  label="Quantity on hand"
                  type="number"
                  min={0}
                  placeholder="0"
                />
                <TextField
                  form={form}
                  name="stockAlert"
                  label="Low stock alert"
                  optional
                  type="number"
                  min={0}
                  placeholder="0"
                  description="Flag the product when stock reaches this level."
                />
              </div>
            </FormSection>

            <VariantEditor
              existingVariants={product?.variants}
              attributes={product?.attributes ?? undefined}
              onVariantsChange={onVariantsChange}
            />

            <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen} className="rounded-md border bg-card">
              <CollapsibleTrigger className="group flex w-full items-center justify-between rounded-md px-6 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span>
                  <span className="block text-sm font-semibold">More options</span>
                  <span className="block text-sm text-muted-foreground">URL handle, customs code, badges and attributes.</span>
                </span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <AdvancedFields form={form} />
              </CollapsibleContent>
            </Collapsible>
          </div>

          <div className="space-y-6 lg:sticky lg:top-8">
            <FormSection title="Status">
              <SwitchField
                form={form}
                name="isActive"
                label="Active"
                description="Active products can be seen and bought on your storefront."
              />
            </FormSection>
            <FormSection title="Organization">
              <OptionSelect form={form} name="categoryId" label="Category" placeholder="No category" options={categories} />
              <OptionSelect form={form} name="brandId" label="Brand" placeholder="No brand" options={brands} />
            </FormSection>
          </div>
        </div>
      )}
    </form>
  );
}
