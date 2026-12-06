"use client";

import { Badge } from "@/components/ui/badge";
import { DetailFields, DetailSection } from "@/components/data-grid";
import type { TenantRow } from "@/lib/api/subscription/grid";

const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const fmtDate = (value?: string) => (value ? dateTime.format(new Date(value)) : null);

export function TenantDetail({ tenant }: { tenant: TenantRow }) {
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
    </div>
  );
}
