"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { authActionClient } from "@/lib/safe-action";
import { CONTACTS_TAG } from "./constants";
import { quickCreateContact } from "./service";

export const quickCreateContactAction = authActionClient
  .inputSchema(z.object({ name: z.string().min(1), phone: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    const contact = await quickCreateContact(parsedInput);
    updateTag(CONTACTS_TAG);
    return { contact };
  });
