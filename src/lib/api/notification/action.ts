"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { authActionClient } from "@/lib/safe-action";
import { NOTIFICATIONS_TAG } from "./constants";
import { getNotificationCounts, getNotifications, markNotificationRead, markAllNotificationsRead } from "./service";

export const getNotificationsAction = authActionClient
  .inputSchema(z.object({ page: z.number().int().min(1).optional(), limit: z.number().int().min(1).max(50).optional() }))
  .action(async ({ parsedInput }) => {
    const [list, counts] = await Promise.all([getNotifications(parsedInput), getNotificationCounts()]);
    return { notifications: list.data, total: list.total, counts };
  });

export const markReadAction = authActionClient
  .inputSchema(z.object({ id: z.string() }))
  .action(async ({ parsedInput }) => {
    const notification = await markNotificationRead(parsedInput.id);
    updateTag(NOTIFICATIONS_TAG);
    return { notification };
  });

export const markAllReadAction = authActionClient
  .inputSchema(z.object({}))
  .action(async () => {
    await markAllNotificationsRead();
    updateTag(NOTIFICATIONS_TAG);
    return { success: true };
  });
