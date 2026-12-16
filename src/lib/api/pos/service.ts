import "server-only";
import { apiClient } from "@/lib/api/client";
import type {
  Register,
  Shift,
  ShiftCashEvent,
  PosSale,
  HeldCart,
  PosPurchase,
  ReturnPolicy,
  IrdSyncStatus,
} from "./types";
import {
  POS_REGISTERS_TAG,
  POS_SHIFTS_TAG,
  POS_SALES_TAG,
  POS_PURCHASES_TAG,
} from "./constants";

// --- Registers ---
export async function getRegisters() {
  return apiClient<Register[]>("/admin/pos/registers", { auth: "owner", tags: [POS_REGISTERS_TAG] });
}

export async function getRegister(id: string) {
  return apiClient<Register>(`/admin/pos/registers/${id}`, { auth: "owner", tags: [POS_REGISTERS_TAG] });
}

export async function createRegister(data: { name: string; warehouseId: string; paymentMethods?: string[] }) {
  return apiClient<Register>("/admin/pos/registers", { method: "POST", body: data, auth: "owner" });
}

export async function updateRegister(id: string, data: Partial<Register>) {
  return apiClient<Register>(`/admin/pos/registers/${id}`, { method: "PUT", body: data, auth: "owner" });
}

// --- Shifts ---
export async function openShift(data: { registerId: string; openingBalance: number }) {
  return apiClient<Shift>("/admin/pos/shifts/open", { method: "POST", body: data, auth: "owner" });
}

export async function closeShift(shiftId: string, data: { countedCash: number; blindClosing?: boolean; staffReason?: string }) {
  return apiClient<Shift>(`/admin/pos/shifts/${shiftId}/close`, { method: "POST", body: data, auth: "owner" });
}

export async function getShift(id: string) {
  return apiClient<Shift>(`/admin/pos/shifts/${id}`, { auth: "owner", tags: [POS_SHIFTS_TAG] });
}

export async function getRegisterShifts(registerId: string) {
  return apiClient<Shift[]>(`/admin/pos/registers/${registerId}/shifts`, { auth: "owner", tags: [POS_SHIFTS_TAG] });
}

export async function addCashEvent(shiftId: string, data: { type: string; amount: number; reason?: string; note?: string }) {
  return apiClient<ShiftCashEvent>(`/admin/pos/shifts/${shiftId}/cash-events`, { method: "POST", body: data, auth: "owner" });
}

export async function getCashEvents(shiftId: string) {
  return apiClient<ShiftCashEvent[]>(`/admin/pos/shifts/${shiftId}/cash-events`, { auth: "owner" });
}

export async function reviewShift(shiftId: string, data: { reviewStatus: string; reviewNote?: string }) {
  return apiClient<Shift>(`/admin/pos/shifts/${shiftId}/review`, { method: "POST", body: data, auth: "owner" });
}

export async function getPendingReviewShifts() {
  return apiClient<Shift[]>("/admin/pos/shifts/pending-review", { auth: "owner", tags: [POS_SHIFTS_TAG] });
}

// --- Sales ---
export async function createPosSale(shiftId: string, registerId: string, data: any) {
  return apiClient<PosSale>(`/admin/pos/shifts/${shiftId}/sales?registerId=${registerId}`, {
    method: "POST",
    body: data,
    auth: "owner",
  });
}

/** Sale without a shift when register sessions are turned off for the organization. */
export async function createDirectPosSale(registerId: string, data: any) {
  return apiClient<PosSale>("/admin/pos/sales", {
    method: "POST",
    body: { registerId, ...data },
    auth: "owner",
  });
}

export async function getShiftSales(shiftId: string) {
  return apiClient<PosSale[]>(`/admin/pos/shifts/${shiftId}/sales`, { auth: "owner", tags: [POS_SALES_TAG] });
}

export async function getPosSale(id: string) {
  return apiClient<PosSale>(`/admin/pos/sales/${id}`, { auth: "owner", tags: [POS_SALES_TAG] });
}

export async function markPosSalePrinted(id: string) {
  return apiClient<PosSale>(`/admin/pos/sales/${id}/print`, { method: "POST", auth: "owner" });
}

export async function voidSale(id: string) {
  return apiClient<PosSale>(`/admin/pos/sales/${id}/void`, { method: "POST", auth: "owner" });
}

// --- Held Carts ---
export async function holdCart(shiftId: string, registerId: string, data: { items: any[]; contactId?: string; note?: string }) {
  return apiClient<HeldCart>(`/admin/pos/shifts/${shiftId}/held-carts?registerId=${registerId}`, {
    method: "POST",
    body: data,
    auth: "owner",
  });
}

export async function getHeldCarts(shiftId: string) {
  return apiClient<HeldCart[]>(`/admin/pos/shifts/${shiftId}/held-carts`, { auth: "owner" });
}

export async function recallCart(id: string) {
  return apiClient<HeldCart>(`/admin/pos/held-carts/${id}/recall`, { method: "POST", auth: "owner" });
}

// --- Purchases ---
export async function createPosPurchase(data: any, shiftId?: string) {
  const qs = shiftId ? `?shiftId=${shiftId}` : "";
  return apiClient<PosPurchase>(`/admin/pos/purchases${qs}`, { method: "POST", body: data, auth: "owner" });
}

export async function getPosPurchases(supplierId?: string) {
  const qs = supplierId ? `?supplierId=${supplierId}` : "";
  return apiClient<PosPurchase[]>(`/admin/pos/purchases${qs}`, { auth: "owner", tags: [POS_PURCHASES_TAG] });
}

export async function getPosPurchase(id: string) {
  return apiClient<PosPurchase>(`/admin/pos/purchases/${id}`, { auth: "owner", tags: [POS_PURCHASES_TAG] });
}

// --- Sales Returns ---
export async function validateReturn(saleId: string) {
  return apiClient<any>(`/admin/pos/sales/${saleId}/validate-return`, { auth: "owner" });
}

export async function processReturn(shiftId: string, data: any) {
  return apiClient<any>(`/admin/pos/shifts/${shiftId}/returns`, { method: "POST", body: data, auth: "owner" });
}

// --- Purchase Returns ---
export async function processPurchaseReturn(purchaseId: string, data: any) {
  return apiClient<any>(`/admin/pos/purchases/${purchaseId}/return`, { method: "POST", body: data, auth: "owner" });
}

// --- Explain Difference ---
export async function getExplainDifference(shiftId: string) {
  return apiClient<any>(`/admin/pos/shifts/${shiftId}/explain-difference`, { auth: "owner" });
}

// --- Shift Report ---
export async function getShiftReport(shiftId: string) {
  return apiClient<any>(`/admin/pos/shifts/${shiftId}/report`, { auth: "owner" });
}

// --- Returns Policy ---
export async function getReturnPolicy() {
  return apiClient<ReturnPolicy>("/admin/pos/return-policy", { auth: "owner", allow404: true });
}

export async function saveReturnPolicy(data: Partial<ReturnPolicy>) {
  return apiClient<ReturnPolicy>("/admin/pos/return-policy", { method: "PUT", body: data, auth: "owner" });
}

// --- IRD ---
export async function getIrdSyncStatus() {
  return apiClient<IrdSyncStatus>("/admin/pos/ird/status", { auth: "owner" });
}

export async function retryIrdSync() {
  return apiClient<number>("/admin/pos/ird/retry", { method: "POST", auth: "owner" });
}
