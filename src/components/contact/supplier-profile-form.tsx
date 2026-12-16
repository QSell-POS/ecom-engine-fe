"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { getSupplierProfileAction, saveSupplierProfileAction } from "@/lib/api/contacts/action";
import type { Contact, SupplierProfile } from "@/lib/api/contacts/types";

type BankDetails = { bankName?: string; accountName?: string; accountNumber?: string };

/** Supplier-specific details (terms, lead time, bank) attached to a contact's supplier role. */
export function SupplierProfileForm({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState(contact.businessName ?? "");
  const [pan, setPan] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [leadTimeDays, setLeadTimeDays] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  useEffect(() => {
    let cancelled = false;
    getSupplierProfileAction({ contactId: contact.id })
      .then((result) => {
        if (cancelled) return;
        const profile = result?.data?.profile;
        if (profile) {
          setCompanyName(profile.companyName ?? contact.businessName ?? "");
          setPan(profile.pan ?? "");
          setPaymentTerms(profile.paymentTerms ?? "");
          setLeadTimeDays(profile.leadTimeDays != null ? String(profile.leadTimeDays) : "");
          const bank = (profile.bankDetails ?? {}) as BankDetails;
          setBankName(bank.bankName ?? "");
          setAccountName(bank.accountName ?? "");
          setAccountNumber(bank.accountNumber ?? "");
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [contact.id, contact.businessName]);

  function submit() {
    const bankDetails: BankDetails = {
      ...(bankName.trim() ? { bankName: bankName.trim() } : {}),
      ...(accountName.trim() ? { accountName: accountName.trim() } : {}),
      ...(accountNumber.trim() ? { accountNumber: accountNumber.trim() } : {}),
    };
    startTransition(async () => {
      const result = await saveSupplierProfileAction({
        contactId: contact.id,
        companyName: companyName.trim() || undefined,
        pan: pan.trim() || undefined,
        paymentTerms: paymentTerms.trim() || undefined,
        leadTimeDays: leadTimeDays.trim() === "" ? undefined : Number(leadTimeDays),
        bankDetails: Object.keys(bankDetails).length ? bankDetails : null,
      });
      if (result?.data?.profile) {
        toast.success("Supplier profile saved", { description: contact.name });
        onClose();
        router.refresh();
      } else {
        toast.error(result?.serverError ?? "Couldn't save the supplier profile");
      }
    });
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isPending) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Supplier profile · {contact.name}</DialogTitle>
          <DialogDescription>Payment terms, lead time and bank details used for purchasing.</DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : (
          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="supplier-company">Company name</Label>
              <Input id="supplier-company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier-pan">PAN</Label>
              <Input id="supplier-pan" value={pan} onChange={(e) => setPan(e.target.value)} maxLength={20} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier-terms">Payment terms</Label>
              <Input id="supplier-terms" placeholder="e.g. Net 30" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} maxLength={100} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier-lead">Lead time (days)</Label>
              <Input id="supplier-lead" inputMode="numeric" value={leadTimeDays} onChange={(e) => setLeadTimeDays(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier-bank">Bank</Label>
              <Input id="supplier-bank" value={bankName} onChange={(e) => setBankName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier-acc-name">Account name</Label>
              <Input id="supplier-acc-name" value={accountName} onChange={(e) => setAccountName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier-acc-no">Account number</Label>
              <Input id="supplier-acc-no" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button onClick={submit} disabled={isPending || loading}>
            {isPending && <Spinner className="mr-2" />}
            Save profile
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
