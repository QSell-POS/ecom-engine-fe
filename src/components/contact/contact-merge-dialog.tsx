"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { Contact } from "@/lib/api/contacts/types";

interface ContactMergeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source: Pick<Contact, "name" | "phone" | "email">;
  duplicates: Contact[];
  busy?: boolean;
  /** Use the chosen existing contact as the survivor. */
  onMerge: (survivorId: string) => void;
}

export function ContactMergeDialog({ open, onOpenChange, source, duplicates, busy, onMerge }: ContactMergeDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleMerge = () => {
    if (!selectedId) return;
    onMerge(selectedId);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Possible duplicates found</DialogTitle>
          <DialogDescription>
            The contact &ldquo;{source.name}&rdquo; may already exist. Select the matching record to merge into it and
            keep its history, or close to keep both.
          </DialogDescription>
        </DialogHeader>

        <RadioGroup value={selectedId ?? ""} onValueChange={setSelectedId} className="space-y-3">
          {duplicates.map((dup) => (
            <div key={dup.id} className="flex items-start gap-3 rounded-md border p-3">
              <RadioGroupItem value={dup.id} id={`dup-${dup.id}`} className="mt-0.5" />
              <Label htmlFor={`dup-${dup.id}`} className="flex-1 cursor-pointer space-y-1">
                <div className="font-medium">{dup.name}</div>
                <div className="text-muted-foreground text-sm">
                  {dup.phone && <span>{dup.phone}</span>}
                  {dup.phone && dup.email && <span> · </span>}
                  {dup.email && <span>{dup.email}</span>}
                </div>
                <div className="flex gap-1">
                  {(dup.roles ?? []).map((role) => (
                    <Badge key={role} variant="secondary" className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
              </Label>
            </div>
          ))}
        </RadioGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Keep both
          </Button>
          <Button onClick={handleMerge} disabled={!selectedId || busy}>
            Merge into selected
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
