"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pause, CreditCard, LayoutGrid, Search as SearchIcon, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/api/product/types";
import type { Register, Shift, HeldCart, PosSale } from "@/lib/api/pos/types";
import type { PaymentLine } from "./pos-types";
import { ProductSearch } from "./ProductSearch";
import { CartPanel } from "./CartPanel";
import { OrderSummary } from "./OrderSummary";
import { PaymentDialog } from "./PaymentDialog";
import { TouchGrid } from "./checkout/touch-grid";
import { VariantPicker, type VariantChoice } from "./checkout/variant-picker";
import { CustomerQuickCreate } from "./checkout/customer-quick-create";
import { usePosCheckout } from "@/hooks/use-pos-checkout";
import { useBarcodeScanner } from "@/hooks/use-barcode-scanner";
import { useContact } from "@/hooks/use-contact";
import { createPosSaleAction, createDirectPosSaleAction, holdCartAction, markPosSalePrintedAction, recallCartAction } from "@/lib/api/pos/action";
import { Receipt } from "./checkout/receipt";

interface CheckoutInterfaceProps {
  products: Product[];
  register: Register;
  /** Null when the organization has register sessions turned off. */
  shift: Shift | null;
  heldCarts?: HeldCart[];
}

export function CheckoutInterface({ products, register, shift, heldCarts: initialHeld }: CheckoutInterfaceProps) {
  const checkout = usePosCheckout();
  const { lastScannedBarcode } = useBarcodeScanner();
  const contact = useContact();

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [variantProduct, setVariantProduct] = useState<Product | null>(null);
  const [heldCarts, setHeldCarts] = useState<HeldCart[]>(initialHeld ?? []);
  const [receiptSale, setReceiptSale] = useState<PosSale | null>(null);

  useEffect(() => {
    if (!lastScannedBarcode) return;
    const product = products.find(
      (p) => p.barcode?.toLowerCase() === lastScannedBarcode.toLowerCase(),
    );
    if (product) {
      handleProductSelect(product);
    } else {
      toast.error(`No product found for barcode: ${lastScannedBarcode}`);
    }
  }, [lastScannedBarcode]);

  const handleProductSelect = useCallback(
    (product: Product) => {
      const hasVariants = product.attributes && product.attributes.length > 0 && product.attributes.some((a) => a.values.length > 1);
      if (hasVariants) {
        setVariantProduct(product);
      } else {
        checkout.addItem(product);
      }
    },
    [checkout],
  );

  function handleVariantSelect(variant: VariantChoice) {
    if (variantProduct) {
      checkout.addItem(variantProduct, variant);
      setVariantProduct(null);
    }
  }

  async function handlePay(payments: PaymentLine[], contactId?: string, isDue?: boolean) {
    setSubmitting(true);
    try {
      const saleData = {
        items: checkout.items.map((item) => ({
          productId: item.productId,
          productVariantId: item.productVariantId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountAmount: item.discountAmount,
        })),
        payments: payments.map((p) => ({ method: p.method, amount: p.amount, reference: p.reference })),
        contactId: contactId ?? contact.selectedContact?.id,
        isDue: isDue ?? false,
        storeCreditAmount: payments.find((p) => p.method === "store_credit")?.amount ?? 0,
        loyaltyPointsRedeem: payments.find((p) => p.method === "loyalty")?.amount ?? 0,
        cartDiscountAmount: checkout.cartDiscount > 0 ? checkout.cartDiscount : undefined,
        buyerName: contact.selectedContact?.name,
      };
      const result = shift
        ? await createPosSaleAction({ shiftId: shift.id, registerId: register.id, data: saleData })
        : await createDirectPosSaleAction({ registerId: register.id, data: saleData });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      const sale = result?.data?.sale ?? null;
      toast.success("Sale completed", {
        description: sale?.billNumber ? `Bill #${sale.billNumber}` : undefined,
      });
      checkout.clearCart();
      contact.setSelectedContact(null);
      setPaymentOpen(false);
      if (sale) setReceiptSale(sale);
    } catch (err: any) {
      toast.error(err.message ?? "Failed to complete sale");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleHold() {
    if (!shift) {
      toast.error("Held carts require register sessions");
      return;
    }
    try {
      const result = await holdCartAction({
        shiftId: shift.id,
        registerId: register.id,
        items: checkout.items.map((item) => ({
          productId: item.productId,
          productVariantId: item.productVariantId,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountAmount: item.discountAmount,
        })),
        contactId: contact.selectedContact?.id,
      });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      toast.success("Cart held");
      checkout.clearCart();
    } catch (err: any) {
      toast.error(err.message ?? "Failed to hold cart");
    }
  }

  async function handleRecall(cartId: string) {
    try {
      const result = await recallCartAction({ id: cartId });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      if (result?.data?.cart) {
        const recalled = result.data.cart;
        for (const item of recalled.items) {
          const product = products.find((p) => p.id === item.productId);
          if (product) checkout.addItem(product);
        }
        setHeldCarts((prev) => prev.filter((c) => c.id !== cartId));
        toast.success("Cart recalled");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Failed to recall cart");
    }
  }

  return (
    <div className="flex h-full gap-4 p-4">
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <Tabs defaultValue="search" className="flex-1 flex flex-col min-h-0">
          <TabsList className="shrink-0">
            <TabsTrigger value="search" className="min-h-[44px] gap-1.5">
              <SearchIcon className="size-4" /> Search
            </TabsTrigger>
            <TabsTrigger value="grid" className="min-h-[44px] gap-1.5">
              <LayoutGrid className="size-4" /> Grid
            </TabsTrigger>
          </TabsList>
          <TabsContent value="search" className="flex-1 flex flex-col gap-3 min-h-0 mt-3">
            <ProductSearch products={products} onSelect={handleProductSelect} />
            <div className="flex-1 min-h-0 overflow-auto">
              <CartPanel
                items={checkout.items}
                onUpdateQuantity={checkout.updateQuantity}
                onUpdateDiscount={checkout.updateDiscount}
                onRemove={checkout.removeItem}
              />
            </div>
          </TabsContent>
          <TabsContent value="grid" className="flex-1 min-h-0 mt-3">
            <TouchGrid products={products} onSelect={handleProductSelect} />
          </TabsContent>
        </Tabs>
      </div>

      <div className="w-72 shrink-0 flex flex-col gap-3">
        <CustomerQuickCreate
          selectedContact={contact.selectedContact}
          onSelectContact={contact.setSelectedContact}
          onClearContact={() => contact.setSelectedContact(null)}
          searchResults={contact.searchResults}
          searching={contact.searching}
          onSearch={contact.searchContacts}
          onQuickCreate={contact.quickCreate}
        />

        <OrderSummary items={checkout.items} />

        {checkout.cartDiscount > 0 && (
          <div className="text-xs text-green-600 text-center">
            Cart discount: -Rs. {checkout.cartDiscount.toFixed(2)}
          </div>
        )}

        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" disabled={checkout.items.length === 0 || !shift} onClick={handleHold} className="min-h-[44px]">
              <Pause className="size-4 mr-2" /> Hold
            </Button>
            <Button disabled={checkout.items.length === 0} onClick={() => setPaymentOpen(true)} className="min-h-[44px]">
              <CreditCard className="size-4 mr-2" /> Pay
            </Button>
          </div>
          {checkout.items.length > 0 && (
            <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={checkout.clearCart}>
              <Trash2 className="size-3 mr-1" /> Clear Cart
            </Button>
          )}
        </div>

        {heldCarts.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Held Carts ({heldCarts.length})</p>
            {heldCarts.map((cart) => (
              <Button
                key={cart.id}
                variant="outline"
                size="sm"
                className="w-full justify-start min-h-[44px]"
                onClick={() => handleRecall(cart.id)}
              >
                <RotateCcw className="size-3 mr-1.5" />
                {cart.items.length} items · {new Date(cart.heldAt).toLocaleTimeString()}
              </Button>
            ))}
          </div>
        )}
      </div>

      <PaymentDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        items={checkout.items}
        onSubmit={handlePay}
        submitting={submitting}
        contactId={contact.selectedContact?.id}
      />

      <Dialog open={receiptSale !== null} onOpenChange={(open) => !open && setReceiptSale(null)}>
        <DialogContent className="max-h-[90vh] max-w-md overflow-auto">
          <DialogHeader>
            <DialogTitle>Receipt {receiptSale?.billNumber ? `#${receiptSale.billNumber}` : ""}</DialogTitle>
          </DialogHeader>
          {receiptSale && (
            <Receipt
              sale={receiptSale}
              businessName={register.name}
              onBeforePrint={async () => {
                const result = await markPosSalePrintedAction({ id: receiptSale.id });
                if (result?.data?.sale) setReceiptSale(result.data.sale);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <VariantPicker
        product={variantProduct}
        open={variantProduct !== null}
        onSelect={handleVariantSelect}
        onClose={() => setVariantProduct(null)}
      />
    </div>
  );
}
