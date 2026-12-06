"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { authActionClient } from "@/lib/safe-action";
import { createPaymentSetting, deletePaymentSetting, updatePaymentSetting } from "./service";
import { PAYMENT_SETTINGS_TAG } from "./constants";

const GatewayEnum = z.enum(["ESEWA", "KHALTI"]);
const EnvironmentEnum = z.enum(["sandbox", "production"]);

const CreateSchema = z.object({
  gateway: GatewayEnum,
  secretKey: z.string().min(4, "Secret key must be at least 4 characters"),
  merchantCode: z.string().optional(),
  environment: EnvironmentEnum.optional(),
});

const UpdateSchema = z.object({
  id: z.string().uuid(),
  secretKey: z.string().min(4).optional(),
  merchantCode: z.string().optional(),
  environment: EnvironmentEnum.optional(),
  isActive: z.boolean().optional(),
});

const DeleteSchema = z.object({ id: z.string().uuid() });

export const createPaymentSettingAction = authActionClient.inputSchema(CreateSchema).action(async ({ parsedInput }) => {
  const config = await createPaymentSetting(parsedInput);
  updateTag(PAYMENT_SETTINGS_TAG);
  return { config };
});

export const updatePaymentSettingAction = authActionClient.inputSchema(UpdateSchema).action(async ({ parsedInput }) => {
  const { id, ...data } = parsedInput;
  const config = await updatePaymentSetting(id, data);
  updateTag(PAYMENT_SETTINGS_TAG);
  return { config };
});

export const deletePaymentSettingAction = authActionClient.inputSchema(DeleteSchema).action(async ({ parsedInput }) => {
  await deletePaymentSetting(parsedInput.id);
  updateTag(PAYMENT_SETTINGS_TAG);
  return { deleted: true };
});
