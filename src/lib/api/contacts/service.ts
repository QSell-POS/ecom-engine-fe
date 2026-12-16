import "server-only";
import { apiClient, apiList } from "@/lib/api/client";
import { buildQuery } from "@/lib/api/shared/types";
import type { Contact, ContactInput, ContactWithBalances, SupplierProfile } from "./types";
import { CONTACTS_TAG, contactTag } from "./constants";

/** `search` covers name, email and phone; `role` filters by customer/supplier/lead. */
export async function getContacts(params?: { search?: string; role?: string; page?: number; limit?: number }) {
  const response = await apiList<Contact>(`/admin/contacts${buildQuery(params)}`, {
    auth: "owner",
    tags: [CONTACTS_TAG],
    revalidate: 15,
  });
  return response.data;
}

export async function getContact(id: string) {
  return apiClient<ContactWithBalances>(`/admin/contacts/${id}`, {
    auth: "owner",
    tags: [contactTag(id)],
    revalidate: false,
  });
}

export async function quickCreateContact(data: ContactInput) {
  return apiClient<Contact>("/admin/contacts/quick-create", {
    method: "POST",
    body: data,
    auth: "owner",
  });
}

export async function searchContacts(query: string) {
  const response = await apiList<ContactWithBalances>(
    `/admin/contacts?search=${encodeURIComponent(query)}&limit=10`,
    { auth: "owner", revalidate: false },
  );
  return response.data;
}

export async function findDuplicateContacts(input: { phone?: string; email?: string }) {
  return apiClient<Contact[]>(`/admin/contacts/duplicates${buildQuery(input)}`, {
    auth: "owner",
    revalidate: false,
  });
}

export async function createContact(data: ContactInput) {
  return apiClient<Contact>("/admin/contacts", { method: "POST", body: data, auth: "owner" });
}

export async function updateContact(id: string, data: Partial<ContactInput>) {
  return apiClient<Contact>(`/admin/contacts/${id}`, { method: "PUT", body: data, auth: "owner" });
}

export async function deleteContact(id: string) {
  return apiClient<null>(`/admin/contacts/${id}`, { method: "DELETE", auth: "owner" });
}

export async function mergeContacts(survivorId: string, mergedId: string) {
  return apiClient<Contact>("/admin/contacts/merge", {
    method: "POST",
    body: { survivorId, mergedId },
    auth: "owner",
  });
}

export async function getSupplierProfile(contactId: string) {
  return apiClient<SupplierProfile | null>(`/admin/contacts/${contactId}/supplier-profile`, {
    auth: "owner",
    revalidate: false,
  });
}

export async function saveSupplierProfile(contactId: string, data: Partial<SupplierProfile>) {
  return apiClient<SupplierProfile>(`/admin/contacts/${contactId}/supplier-profile`, {
    method: "PUT",
    body: data,
    auth: "owner",
  });
}
