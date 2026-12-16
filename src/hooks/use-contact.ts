"use client";

import { useState, useCallback } from "react";
import { quickCreateContactAction, searchContactsAction } from "@/lib/api/contacts/action";
import type { ContactWithBalances } from "@/lib/api/contacts/types";

export type Contact = ContactWithBalances;

export function useContact() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [searchResults, setSearchResults] = useState<Contact[]>([]);
  const [searching, setSearching] = useState(false);

  const searchContacts = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const result = await searchContactsAction({ query });
      setSearchResults(result?.data?.contacts ?? []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const quickCreate = useCallback(async (name: string, phone: string): Promise<Contact | null> => {
    try {
      const result = await quickCreateContactAction({ name, phone, roles: ["customer"] });
      const contact = result?.data?.contact ?? null;
      if (contact) setSelectedContact(contact);
      return contact;
    } catch {
      return null;
    }
  }, []);

  return {
    selectedContact,
    setSelectedContact,
    searchResults,
    searching,
    searchContacts,
    quickCreate,
  };
}
