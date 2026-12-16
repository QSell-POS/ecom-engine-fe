"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Users, Building2, UserRound, Pencil, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { deleteContactAction } from "@/lib/api/contacts/action";
import type { Contact, ContactRole } from "@/lib/api/contacts/types";
import { ContactForm } from "./contact-form";
import { SupplierProfileForm } from "./supplier-profile-form";

const ROLE_LABELS: Record<ContactRole, string> = {
  customer: "Customer",
  supplier: "Supplier",
  lead: "Lead",
};

function ContactRow({
  contact,
  onEdit,
  onSupplierProfile,
  onDelete,
}: {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onSupplierProfile: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4 hover:bg-accent/50 transition-colors">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
          {contact.type === "business" ? (
            <Building2 className="size-4 text-muted-foreground" />
          ) : (
            <UserRound className="size-4 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{contact.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {[contact.phone, contact.email].filter(Boolean).join(" · ") || contact.businessName || "No contact details"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {(contact.roles ?? []).map((role) => (
          <Badge key={role} variant="outline" className="text-xs">
            {ROLE_LABELS[role]}
          </Badge>
        ))}
        {!contact.isActive && <Badge variant="secondary" className="text-xs">Inactive</Badge>}
        {(contact.roles ?? []).includes("supplier") && (
          <Button variant="ghost" size="icon-sm" aria-label={`Supplier profile for ${contact.name}`} onClick={() => onSupplierProfile(contact)}>
            <Truck className="size-4" />
          </Button>
        )}
        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${contact.name}`} onClick={() => onEdit(contact)}>
          <Pencil className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${contact.name}`} onClick={() => onDelete(contact)}>
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function ContactList({ contacts }: { contacts: Contact[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [items, setItems] = useState(contacts);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [supplierFor, setSupplierFor] = useState<Contact | null>(null);

  // The server re-renders after an action; keep the list in step with it.
  useEffect(() => setItems(contacts), [contacts]);

  const filtered = items.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone ?? "").includes(search) || (c.email ?? "").toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || (c.roles ?? []).includes(roleFilter as ContactRole);
    return matchSearch && matchRole;
  });

  function remove(contact: Contact) {
    startTransition(async () => {
      const result = await deleteContactAction({ id: contact.id });
      if (result?.data?.success) {
        setItems((current) => current.filter((c) => c.id !== contact.id));
        toast.success("Contact deleted", { description: contact.name });
        router.refresh();
      } else {
        toast.error(result?.serverError ?? "Couldn't delete this contact");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="customer">Customers</SelectItem>
            <SelectItem value="supplier">Suppliers</SelectItem>
            <SelectItem value="lead">Leads</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => setCreating(true)} disabled={isPending}>
          <Plus className="mr-2 size-4" /> New contact
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="size-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">No contacts found</p>
            <p className="text-sm text-muted-foreground">
              {search ? "Try a different search term." : "Create your first contact to get started."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((contact) => (
            <ContactRow
              key={contact.id}
              contact={contact}
              onEdit={setEditing}
              onSupplierProfile={setSupplierFor}
              onDelete={remove}
            />
          ))}
        </div>
      )}

      {creating && <ContactForm onClose={() => setCreating(false)} />}
      {editing && <ContactForm contact={editing} onClose={() => setEditing(null)} />}
      {supplierFor && <SupplierProfileForm contact={supplierFor} onClose={() => setSupplierFor(null)} />}
    </div>
  );
}
