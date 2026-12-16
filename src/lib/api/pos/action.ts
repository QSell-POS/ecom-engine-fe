"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { authActionClient } from "@/lib/safe-action";
import {
  POS_SHIFTS_TAG,
  POS_SALES_TAG,
  POS_REGISTERS_TAG,
  POS_PURCHASES_TAG,
} from "./constants";
import {
  openShift,
  closeShift,
  createPosSale,
  createDirectPosSale,
  getPosSale,
  markPosSalePrinted,
  voidSale,
  holdCart,
  recallCart,
  addCashEvent,
  reviewShift,
  createRegister,
  updateRegister,
  createPosPurchase,
  saveReturnPolicy,
  processReturn,
  processPurchaseReturn,
} from "./service";
import { INVENTORY_TAG } from "@/lib/api/inventory/constants";

export const openShiftAction = authActionClient
  .inputSchema(z.object({ registerId: z.string(), openingBalance: z.number() }))
  .action(async ({ parsedInput }) => {
    const shift = await openShift(parsedInput);
    updateTag(POS_SHIFTS_TAG);
    return { shift };
  });

export const closeShiftAction = authActionClient
  .inputSchema(z.object({ shiftId: z.string(), countedCash: z.number(), blindClosing: z.boolean().optional(), staffReason: z.string().optional() }))
  .action(async ({ parsedInput: { shiftId, ...data } }) => {
    const shift = await closeShift(shiftId, data);
    updateTag(POS_SHIFTS_TAG);
    return { shift };
  });

export const createPosSaleAction = authActionClient
  .inputSchema(z.object({ shiftId: z.string(), registerId: z.string(), data: z.any() }))
  .action(async ({ parsedInput: { shiftId, registerId, data } }) => {
    const created = await createPosSale(shiftId, registerId, data);
    const sale = await getPosSale(created.id);
    updateTag(POS_SALES_TAG);
    updateTag(POS_SHIFTS_TAG);
    updateTag(INVENTORY_TAG);
    return { sale };
  });

export const createDirectPosSaleAction = authActionClient
  .inputSchema(z.object({ registerId: z.string(), data: z.any() }))
  .action(async ({ parsedInput: { registerId, data } }) => {
    const created = await createDirectPosSale(registerId, data);
    const sale = await getPosSale(created.id);
    updateTag(POS_SALES_TAG);
    updateTag(POS_SHIFTS_TAG);
    updateTag(INVENTORY_TAG);
    return { sale };
  });

export const markPosSalePrintedAction = authActionClient
  .inputSchema(z.object({ id: z.string() }))
  .action(async ({ parsedInput: { id } }) => {
    const sale = await markPosSalePrinted(id);
    updateTag(POS_SALES_TAG);
    return { sale };
  });

export const voidSaleAction = authActionClient
  .inputSchema(z.object({ id: z.string() }))
  .action(async ({ parsedInput: { id } }) => {
    const sale = await voidSale(id);
    updateTag(POS_SALES_TAG);
    updateTag(INVENTORY_TAG);
    return { sale };
  });

export const holdCartAction = authActionClient
  .inputSchema(z.object({ shiftId: z.string(), registerId: z.string(), items: z.any(), contactId: z.string().optional(), note: z.string().optional() }))
  .action(async ({ parsedInput: { shiftId, registerId, ...data } }) => {
    const cart = await holdCart(shiftId, registerId, data);
    updateTag(POS_SHIFTS_TAG);
    return { cart };
  });

export const recallCartAction = authActionClient
  .inputSchema(z.object({ id: z.string() }))
  .action(async ({ parsedInput: { id } }) => {
    const cart = await recallCart(id);
    updateTag(POS_SHIFTS_TAG);
    return { cart };
  });

export const addCashEventAction = authActionClient
  .inputSchema(z.object({ shiftId: z.string(), type: z.string(), amount: z.number(), reason: z.string().optional(), note: z.string().optional() }))
  .action(async ({ parsedInput: { shiftId, ...data } }) => {
    const event = await addCashEvent(shiftId, data);
    updateTag(POS_SHIFTS_TAG);
    return { event };
  });

export const reviewShiftAction = authActionClient
  .inputSchema(z.object({ shiftId: z.string(), reviewStatus: z.string(), reviewNote: z.string().optional() }))
  .action(async ({ parsedInput: { shiftId, ...data } }) => {
    const shift = await reviewShift(shiftId, data);
    updateTag(POS_SHIFTS_TAG);
    return { shift };
  });

export const createRegisterAction = authActionClient
  .inputSchema(z.object({ name: z.string(), warehouseId: z.string(), paymentMethods: z.string().array().optional() }))
  .action(async ({ parsedInput }) => {
    const register = await createRegister(parsedInput);
    updateTag(POS_REGISTERS_TAG);
    return { register };
  });

export const updateRegisterAction = authActionClient
  .inputSchema(z.object({ id: z.string(), data: z.any() }))
  .action(async ({ parsedInput: { id, data } }) => {
    const register = await updateRegister(id, data);
    updateTag(POS_REGISTERS_TAG);
    return { register };
  });

export const createPosPurchaseAction = authActionClient
  .inputSchema(z.object({ data: z.any(), shiftId: z.string().optional() }))
  .action(async ({ parsedInput: { data, shiftId } }) => {
    const purchase = await createPosPurchase(data, shiftId);
    updateTag(POS_PURCHASES_TAG);
    updateTag(INVENTORY_TAG);
    return { purchase };
  });

export const saveReturnPolicyAction = authActionClient
  .inputSchema(z.object({ data: z.any() }))
  .action(async ({ parsedInput: { data } }) => {
    const policy = await saveReturnPolicy(data);
    return { policy };
  });

export const processReturnAction = authActionClient
  .inputSchema(z.object({ shiftId: z.string(), data: z.any() }))
  .action(async ({ parsedInput: { shiftId, data } }) => {
    const result = await processReturn(shiftId, data);
    updateTag(POS_SALES_TAG);
    updateTag(INVENTORY_TAG);
    return { result };
  });

export const processPurchaseReturnAction = authActionClient
  .inputSchema(z.object({ purchaseId: z.string(), data: z.any() }))
  .action(async ({ parsedInput: { purchaseId, data } }) => {
    const result = await processPurchaseReturn(purchaseId, data);
    updateTag(POS_PURCHASES_TAG);
    updateTag(INVENTORY_TAG);
    return { result };
  });
