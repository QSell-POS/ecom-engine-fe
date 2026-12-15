export interface CartItem {
  productId: string;
  productVariantId?: string | null;
  name: string;
  variantLabel?: string | null;
  sku?: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
  availableStock: number;
}

export interface PaymentLine {
  method: string;
  amount: number;
  reference?: string;
}
