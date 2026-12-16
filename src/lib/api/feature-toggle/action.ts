"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { authActionClient } from "@/lib/safe-action";
import { FEATURE_TOGGLES_TAG } from "./constants";
import { saveFeatureToggle } from "./service";

export const saveFeatureToggleAction = authActionClient
  .inputSchema(
    z.object({
      featureKey: z.string().trim().min(1).max(100),
      enabled: z.boolean(),
      level: z.enum(["organization", "app", "warehouse", "register"]).optional(),
      configValue: z.record(z.string(), z.unknown()).optional(),
    }),
  )
  .action(async ({ parsedInput }) => {
    const toggle = await saveFeatureToggle(parsedInput);
    updateTag(FEATURE_TOGGLES_TAG);
    return { toggle };
  });
