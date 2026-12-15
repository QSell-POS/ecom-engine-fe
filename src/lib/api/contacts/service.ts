import "server-only";
import { apiClient } from "@/lib/api/client";
import type { Contact, ContactWithBalances } from "./types";
import { CONTACTS_TAG } from "./constants";

export async function getContacts(params?: { search?: string; role?: string }) {
  const qs = new URLSearchParams();
  if (params?.search) qs.set("search", params.search);
  if (params?.role) qs.set("role", params.role);
  const query = qs.toString();
  return apiClient<Contact[]>(`/admin/contacts${query ? `?${query}` : ""}`, {
    auth: "owner",
    tags: [CONTACTS_TAG],
  });
}

export async function getContact(id: string) {
  return apiClient<ContactWithBalances>(`/admin/contacts/${id}`, {
    auth: "owner",
    tags: [CONTACTS_TAG],
  });
}

export async function quickCreateContact(data: { name: string; phone: string }) {
  return apiClient<Contact>("/admin/contacts/quick-create", {
    method: "POST",
    body: data,
    auth: "owner",
  });
}

export async function searchContacts(query: string) {
  return apiClient<ContactWithBalances[]>(`/admin/contacts?search=${encodeURIComponent(query)}`, {
    auth: "owner",
  });
}
