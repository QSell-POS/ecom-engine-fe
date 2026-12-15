"use client";

import { useState, useCallback } from "react";

export interface Contact {
  id: string;
  name: string;
  businessName?: string | null;
  phone?: string | null;
  email?: string | null;
  roles?: string[];
  dueBalance?: number;
  storeCreditBalance?: number;
  loyaltyPoints?: number;
}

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
      const res = await fetch(`/api/proxy/admin/contacts?search=${encodeURIComponent(query)}&limit=10`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(Array.isArray(data) ? data : data.data ?? []);
      } else {
        setSearchResults([]);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const quickCreate = useCallback(async (name: string, phone: string): Promise<Contact | null> => {
    try {
      const res = await fetch("/api/proxy/admin/contacts/quick-create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, phone, roles: ["customer"] }),
      });
      if (res.ok) {
        const contact = await res.json();
        setSelectedContact(contact);
        return contact;
      }
      return null;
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
