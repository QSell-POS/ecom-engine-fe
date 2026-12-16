"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  createContactAction,
  findDuplicateContactsAction,
  mergeContactsAction,
  updateContactAction,
} from "@/lib/api/contacts/action";
import type { Contact, ContactRole } from "@/lib/api/contacts/types";
import { ContactMergeDialog } from "./contact-merge-dialog";

const ROLES: { value: ContactRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "supplier", label: "Supplier" },
  { value: "lead", label: "Lead" },
];

export function ContactForm({
  contact,
  onClose,
  onSaved,
}: {
  contact?: Contact;
  onClose: () => void;
  onSaved?: (contact: Contact) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(contact?.name ?? "");
  const [phone, setPhone] = useState(contact?.phone ?? "");
  const [email, setEmail] = useState(contact?.email ?? "");
  const [businessName, setBusinessName] = useState(contact?.businessName ?? "");
  const [type, setType] = useState<"person" | "business">(contact?.type ?? "person");
  const [roles, setRoles] = useState<ContactRole[]>(contact?.roles?.length ? contact.roles : ["customer"]);
  const [notes, setNotes] = useState(contact?.notes ?? "");
  const [duplicates, setDuplicates] = useState<Contact[]>([]);

  const draft = {
    name: name.trim(),
    phone: phone.trim() || undefined,
    email: email.trim() || undefined,
    businessName: businessName.trim() || undefined,
    type,
    roles,
    notes: notes.trim() || undefined,
  };

  function finish(saved: Contact, message: string) {
    toast.success(message, { description: saved.name });
    onSaved?.(saved);
    onClose();
    router.refresh();
  }

  function toggleRole(role: ContactRole, checked: boolean) {
    setRoles((current) => {
      const next = checked ? [...new Set([...current, role])] : current.filter((r) => r !== role);
      return next.length ? next : current;
    });
  }

  function save(keepBoth = false) {
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    startTransition(async () => {
      if (contact) {
        if (!keepBoth && (draft.phone || draft.email)) {
          const dupResult = await findDuplicateContactsAction({ phone: draft.phone, email: draft.email });
          const found = (dupResult?.data?.duplicates ?? []).filter((c) => c.id !== contact.id);
          if (found.length > 0) {
            setDuplicates(found);
            return;
          }
        }
        const result = await updateContactAction({ id: contact.id, ...draft });
        if (result?.data?.contact) finish(result.data.contact, "Contact updated");
        else toast.error(result?.serverError ?? "Failed to update contact");
        return;
      }

      if (!keepBoth && (draft.phone || draft.email)) {
        const dupResult = await findDuplicateContactsAction({ phone: draft.phone, email: draft.email });
        const found = dupResult?.data?.duplicates ?? [];
        if (found.length > 0) {
          setDuplicates(found);
          return;
        }
      }
      const result = await createContactAction(draft);
      if (result?.data?.contact) finish(result.data.contact, "Contact created");
      else toast.error(result?.serverError ?? "Failed to create contact");
    });
  }

  function mergeInto(survivorId: string) {
    startTransition(async () => {
      let result;
      if (contact) {
        result = await mergeContactsAction({ survivorId, mergedId: contact.id });
      } else {
        // The new person is folded into the existing contact rather than duplicated.
        result = await updateContactAction({ id: survivorId, ...draft });
      }
      if (result?.data?.contact) {
        setDuplicates([]);
        finish(result.data.contact, "Contact merged");
      } else {
        toast.error(result?.serverError ?? "Failed to merge contact");
      }
    });
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open && !isPending) onClose(); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{contact ? "Edit contact" : "New contact"}</DialogTitle>
            <DialogDescription>
              {contact ? "Update this person's or business's details." : "Add a person or business. Duplicate phone or email is caught before saving."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Name</Label>
              <Input id="contact-name" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-phone">Phone</Label>
                <Input id="contact-phone" placeholder="+977 98..." value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input id="contact-email" type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as "person" | "business")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="person">Person</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-business">Business name</Label>
                <Input id="contact-business" placeholder="Optional" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Roles</Label>
              <div className="flex flex-wrap gap-4">
                {ROLES.map((role) => (
                  <label key={role.value} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={roles.includes(role.value)} onCheckedChange={(checked) => toggleRole(role.value, Boolean(checked))} />
                    {role.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-notes">Notes</Label>
              <Textarea id="contact-notes" rows={2} placeholder="Optional" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
            <Button onClick={() => save(false)} disabled={isPending}>
              {isPending && <Spinner className="mr-2" />}
              {contact ? "Save changes" : "Create contact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {duplicates.length > 0 && (
        <ContactMergeDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setDuplicates([]);
              // "Keep both" on a new contact creates it as entered.
              if (!contact) save(true);
            }
          }}
          source={{ name: draft.name, phone: draft.phone ?? null, email: draft.email ?? null }}
          duplicates={duplicates}
          busy={isPending}
          onMerge={mergeInto}
        />
      )}
    </>
  );
}
