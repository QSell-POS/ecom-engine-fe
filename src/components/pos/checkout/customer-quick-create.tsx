"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Search, UserPlus, X, Loader2, Wallet, Star, CreditCard } from "lucide-react";
import { toast } from "sonner";
import type { Contact } from "@/hooks/use-contact";

interface CustomerQuickCreateProps {
  selectedContact: Contact | null;
  onSelectContact: (contact: Contact) => void;
  onClearContact: () => void;
  searchResults: Contact[];
  searching: boolean;
  onSearch: (query: string) => void;
  onQuickCreate: (name: string, phone: string) => Promise<Contact | null>;
}

export function CustomerQuickCreate({
  selectedContact,
  onSelectContact,
  onClearContact,
  searchResults,
  searching,
  onSearch,
  onQuickCreate,
}: CustomerQuickCreateProps) {
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [creating, setCreating] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length >= 2) {
      debounceRef.current = setTimeout(() => {
        onSearch(query);
        setDropdownOpen(true);
      }, 300);
    } else {
      setDropdownOpen(false);
    }
  }, [query, onSearch]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleCreate() {
    if (!createName.trim() || !createPhone.trim()) return;
    setCreating(true);
    try {
      const contact = await onQuickCreate(createName.trim(), createPhone.trim());
      if (contact) {
        toast.success("Customer created");
        setShowCreate(false);
        setCreateName("");
        setCreatePhone("");
        setQuery("");
      } else {
        toast.error("Failed to create customer");
      }
    } finally {
      setCreating(false);
    }
  }

  if (selectedContact) {
    return (
      <Card className="border-primary/50">
        <CardContent className="p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-sm">{selectedContact.name}</span>
            <Button variant="ghost" size="icon" className="size-6" onClick={onClearContact}>
              <X className="size-3" />
            </Button>
          </div>
          {selectedContact.phone && (
            <p className="text-xs text-muted-foreground">{selectedContact.phone}</p>
          )}
          <div className="flex flex-wrap gap-2 text-xs">
            {selectedContact.dueBalance != null && selectedContact.dueBalance > 0 && (
              <Badge variant="destructive" className="gap-1">
                <CreditCard className="size-3" />
                Due: Rs. {selectedContact.dueBalance.toFixed(0)}
              </Badge>
            )}
            {selectedContact.storeCreditBalance != null && selectedContact.storeCreditBalance > 0 && (
              <Badge variant="secondary" className="gap-1">
                <Wallet className="size-3" />
                Credit: Rs. {selectedContact.storeCreditBalance.toFixed(0)}
              </Badge>
            )}
            {selectedContact.loyaltyPoints != null && selectedContact.loyaltyPoints > 0 && (
              <Badge variant="secondary" className="gap-1">
                <Star className="size-3" />
                {selectedContact.loyaltyPoints} pts
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showCreate) {
    return (
      <Card>
        <CardContent className="p-3 space-y-3">
          <p className="text-sm font-medium">Quick Create Customer</p>
          <div className="space-y-2">
            <Label className="text-xs">Phone</Label>
            <Input
              value={createPhone}
              onChange={(e) => setCreatePhone(e.target.value)}
              placeholder="Phone number"
              className="h-9"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Name</Label>
            <Input
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder="Full name"
              className="h-9"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="min-h-[44px] flex-1" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button size="sm" className="min-h-[44px] flex-1" disabled={creating || !createName.trim() || !createPhone.trim()} onClick={handleCreate}>
              {creating && <Loader2 className="size-3 mr-1 animate-spin" />}
              Create
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div ref={containerRef} className="relative space-y-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
        <Input
          placeholder="Customer name or phone..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setDropdownOpen(true)}
          className="pl-8 h-9 text-sm"
        />
        {searching && <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 animate-spin text-muted-foreground" />}
      </div>
      {dropdownOpen && (
        <div className="absolute z-50 w-full rounded-md border bg-popover shadow-lg max-h-48 overflow-auto">
          {searchResults.map((contact) => (
            <button
              key={contact.id}
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent transition-colors min-h-[44px]"
              onClick={() => {
                onSelectContact(contact);
                setDropdownOpen(false);
                setQuery("");
              }}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{contact.name}</p>
                <p className="text-xs text-muted-foreground">{contact.phone ?? contact.email}</p>
              </div>
            </button>
          ))}
          {searchResults.length === 0 && !searching && (
            <p className="px-3 py-2 text-sm text-muted-foreground">No results</p>
          )}
        </div>
      )}
      <Button
        variant="outline"
        size="sm"
        className="w-full min-h-[44px]"
        onClick={() => setShowCreate(true)}
      >
        <UserPlus className="size-3.5 mr-1.5" />
        New Customer
      </Button>
    </div>
  );
}
