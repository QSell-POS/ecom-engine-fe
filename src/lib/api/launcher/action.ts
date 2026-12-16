"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { authActionClient } from "@/lib/safe-action";
import { LAUNCHER_TAG } from "./constants";
import { activateApp, deactivateApp } from "./service";
import type { AppId } from "./types";

const appIdSchema = z.enum(["commerce", "pos", "inventory", "crm"]);

export const activateAppAction = authActionClient
  .inputSchema(z.object({ appId: appIdSchema }))
  .action(async ({ parsedInput }) => {
    const app = await activateApp(parsedInput.appId as AppId);
    updateTag(LAUNCHER_TAG);
    return { app };
  });

export const deactivateAppAction = authActionClient
  .inputSchema(z.object({ appId: appIdSchema }))
  .action(async ({ parsedInput }) => {
    await deactivateApp(parsedInput.appId as AppId);
    updateTag(LAUNCHER_TAG);
    return { success: true };
  });
