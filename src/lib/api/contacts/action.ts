"use server";

import { z } from "zod";
import { updateTag } from "next/cache";
import { authActionClient } from "@/lib/safe-action";
import { CONTACTS_TAG, contactTag } from "./constants";
import {
  createContact,
  deleteContact,
  findDuplicateContacts,
  getSupplierProfile,
  mergeContacts,
  quickCreateContact,
  saveSupplierProfile,
  searchContacts,
  updateContact,
} from "./service";
import type { SupplierProfile } from "./types";

const optionalText = z.preprocess((value) => (value === "" ? undefined : value), z.string().trim().optional());
const optionalEmail = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.email("Enter a valid email address").optional(),
);
const optionalPhone = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.string().trim().min(5, "Enter a valid phone number").max(30).optional(),
);

const rolesSchema = z.array(z.enum(["customer", "supplier", "lead"])).optional();

const ContactInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  phone: optionalPhone,
  email: optionalEmail,
  businessName: optionalText,
  type: z.enum(["person", "business"]).optional(),
  roles: rolesSchema,
  notes: optionalText,
  isActive: z.boolean().optional(),
});

export const quickCreateContactAction = authActionClient
  .inputSchema(ContactInputSchema)
  .action(async ({ parsedInput }) => {
    const contact = await quickCreateContact(parsedInput);
    updateTag(CONTACTS_TAG);
    updateTag(contactTag(contact.id));
    return { contact };
  });

export const createContactAction = authActionClient
  .inputSchema(ContactInputSchema)
  .action(async ({ parsedInput }) => {
    const contact = await createContact(parsedInput);
    updateTag(CONTACTS_TAG);
    return { contact };
  });

export const updateContactAction = authActionClient
  .inputSchema(ContactInputSchema.partial().extend({ id: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    const { id, ...data } = parsedInput;
    const contact = await updateContact(id, data);
    updateTag(CONTACTS_TAG);
    updateTag(contactTag(id));
    return { contact };
  });

export const deleteContactAction = authActionClient
  .inputSchema(z.object({ id: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    await deleteContact(parsedInput.id);
    updateTag(CONTACTS_TAG);
    updateTag(contactTag(parsedInput.id));
    return { success: true };
  });

export const searchContactsAction = authActionClient
  .inputSchema(z.object({ query: z.string().trim().min(1).max(100) }))
  .action(async ({ parsedInput }) => {
    return { contacts: await searchContacts(parsedInput.query) };
  });

export const findDuplicateContactsAction = authActionClient
  .inputSchema(z.object({ phone: optionalPhone, email: optionalEmail }))
  .action(async ({ parsedInput }) => {
    return { duplicates: await findDuplicateContacts(parsedInput) };
  });

export const mergeContactsAction = authActionClient
  .inputSchema(z.object({ survivorId: z.string().min(1), mergedId: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    const contact = await mergeContacts(parsedInput.survivorId, parsedInput.mergedId);
    updateTag(CONTACTS_TAG);
    updateTag(contactTag(parsedInput.survivorId));
    updateTag(contactTag(parsedInput.mergedId));
    return { contact };
  });

export const getSupplierProfileAction = authActionClient
  .inputSchema(z.object({ contactId: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    return { profile: await getSupplierProfile(parsedInput.contactId) };
  });

const SupplierProfileSchema = z.object({
  companyName: optionalText,
  pan: optionalText,
  paymentTerms: optionalText,
  leadTimeDays: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : value),
    z.coerce.number().int().min(0).max(365).optional(),
  ),
  bankDetails: z.record(z.string(), z.string()).nullable().optional(),
});

export const saveSupplierProfileAction = authActionClient
  .inputSchema(SupplierProfileSchema.extend({ contactId: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    const { contactId, ...data } = parsedInput;
    const profile = await saveSupplierProfile(contactId, data as Partial<SupplierProfile>);
    updateTag(CONTACTS_TAG);
    updateTag(contactTag(contactId));
    return { profile };
  });
