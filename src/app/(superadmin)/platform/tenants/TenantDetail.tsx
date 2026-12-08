"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DetailFields, DetailSection } from "@/components/data-grid";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteTenantAction, updateTenantStatusAction } from "@/lib/api/subscription/action";
import type { TenantRow } from "@/lib/api/subscription/grid";

const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const fmtDate = (value?: string) => (value ? dateTime.format(new Date(value)) : null);

export function TenantDetail({ tenant, onMutated }: { tenant: TenantRow; onMutated?: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");

  function handleToggleStatus() {
    startTransition(async () => {
      try {
        await updateTenantStatusAction(tenant.id, !tenant.isActive);
        toast.success(tenant.isActive ? "Tenant deactivated" : "Tenant activated");
        onMutated?.();
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update status");
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteTenantAction(tenant.id);
        toast.success(`${tenant.name} deleted`);
        setConfirmDelete(false);
        onMutated?.();
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete tenant");
      }
    });
  }

  return (
    <div className="max-w-3xl space-y-10">
      <DetailSection title="Tenant Info">
        <DetailFields
          items={[
            ["Name", tenant.name],
            ["Email", tenant.email],
            ["Subdomain", tenant.subdomain],
            ["Schema", tenant.schemaName],
            [
              "Status",
              <Badge key="status" variant={tenant.isActive ? "default" : "outline"}>
                {tenant.isActive ? "Active" : "Inactive"}
              </Badge>,
            ],
            ["Created", fmtDate(tenant.createdAt)],
            ["Updated", fmtDate(tenant.updatedAt)],
          ]}
        />
      </DetailSection>

      <DetailSection title="Subscription">
        {tenant.subscription ? (
          <DetailFields
            items={[
              ["Plan", tenant.subscription.planName ?? "—"],
              [
                "Status",
                <Badge
                  key="sub-status"
                  variant={tenant.subscription.status === "active" ? "default" : "secondary"}
                >
                  {tenant.subscription.status}
                </Badge>,
              ],
            ]}
          />
        ) : (
          <p className="text-sm text-muted-foreground">No plan assigned.</p>
        )}
      </DetailSection>

      <DetailSection title="Actions">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" disabled={isPending} onClick={handleToggleStatus}>
            {tenant.isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button variant="destructive" size="sm" disabled={isPending} onClick={() => setConfirmDelete(true)}>
            Delete tenant
          </Button>
        </div>
      </DetailSection>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {tenant.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the tenant. All users will lose access and this action cannot be undone.
              Type <strong>{tenant.name}</strong> to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <input
            className="mt-2 w-full rounded-md border px-3 py-2 text-sm"
            placeholder={tenant.name}
            value={deleteInput}
            onChange={(e) => setDeleteInput(e.target.value)}
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteInput("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteInput !== tenant.name || isPending}
              onClick={handleDelete}
            >
              Delete tenant
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
