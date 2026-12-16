export interface Register {
  id: string;
  name: string;
  warehouseId: string;
  isActive: boolean;
  paymentMethods: string[];
  receiptConfig: Record<string, any> | null;
  createdAt: string;
  updatedAt: string;
}

export type ShiftStatus = "open" | "closed";
export type DiscrepancyStatus = "matched" | "over" | "short";
export type ReviewStatus = "pending_review" | "accepted" | "shortage_recorded" | "written_off" | "adjusted";

export interface Shift {
  id: string;
  registerId: string;
  staffId: string;
  startTime: string;
  endTime: string | null;
  status: ShiftStatus;
  openingBalance: number;
  closingBalance: number | null;
  expectedCash: number | null;
  countedCash: number | null;
  discrepancy: number | null;
  discrepancyStatus: DiscrepancyStatus | null;
  staffReason: string | null;
  reviewStatus: ReviewStatus | null;
  reviewedBy: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  blindClosing: boolean;
  previousShiftCarryOver: number | null;
  openingDifference: number | null;
  openingDifferenceReason: string | null;
  cashEvents?: ShiftCashEvent[];
  createdAt: string;
  updatedAt: string;
}

export type CashEventType = "cash_in" | "cash_out" | "cash_drop" | "cash_refund" | "opening_float";

export interface ShiftCashEvent {
  id: string;
  shiftId: string;
  type: CashEventType;
  amount: number;
  reason: string | null;
  category: string | null;
  staffId: string;
  timestamp: string;
  note: string | null;
}

export interface PosSale {
  id: string;
  orderId: string;
  shiftId: string | null;
  registerId: string;
  receiptNumber: string | null;
  contactId: string | null;
  billNumber: string | null;
  billNumberBs: string | null;
  fiscalYear: string | null;
  irdSyncStatus: string;
  isLocked: boolean;
  printCount: number;
  taxableAmount: number;
  vatAmount: number;
  exemptAmount: number;
  zeroRatedAmount: number;
  buyerName: string | null;
  buyerPan: string | null;
  voidedAt: string | null;
  items?: PosSaleItem[];
  payments?: PosSalePayment[];
  createdAt: string;
  updatedAt: string;
}

export interface PosSaleItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productBarcode: string | null;
  productVariantId: string | null;
  variantName: string | null;
  attributes: Record<string, string> | null;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
}

export interface PosSalePayment {
  id: string;
  method: string;
  amount: number;
  reference: string | null;
  status: string;
  paidAt: string | null;
}

export interface HeldCart {
  id: string;
  shiftId: string;
  registerId: string;
  items: Record<string, any>[];
  contactId: string | null;
  note: string | null;
  heldAt: string;
}

export interface PosPurchase {
  id: string;
  supplierId: string;
  shiftId: string | null;
  totalAmount: number;
  paymentStatus: string;
  billReference: string | null;
  date: string;
  items: PosPurchaseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PosPurchaseItem {
  id: string;
  purchaseId: string;
  productId: string;
  productVariantId: string | null;
  quantity: number;
  costPrice: number;
  sellingPrice: number | null;
}

export interface ReturnPolicy {
  id: string;
  returnWindowDays: number;
  permittedRefundMethods: string[];
  managerApprovalAboveAmount: number | null;
  requireReceipt: boolean;
}

export interface IrdSyncStatus {
  pending: number;
  failed: number;
  synced: number;
}
