import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { AuditLogGrid } from "@/components/staff/AuditLogGrid";
import { UpgradePrompt } from "@/components/subscription/UpgradePrompt";
import { ApiError } from "@/lib/api/client";
import { denyUnless } from "@/lib/api/rbac/access";
import { getAuditLog } from "@/lib/api/rbac/service";

export const metadata: Metadata = { title: "Audit log" };

function isPlanError(error: unknown): error is ApiError {
  if (!(error instanceof ApiError) || error.status !== 403) return false;
  const code = (error.data as { error?: string } | undefined)?.error;
  return code === "FEATURE_NOT_AVAILABLE" || code === "PLAN_LIMIT_EXCEEDED";
}

export default async function AuditLogPage() {
  const denied = await denyUnless("staff:manage");
  if (denied) return denied;

  const header = <PageHeader title="Audit log" description="Who changed staff access, and when. Shows the latest 100 entries." />;

  try {
    const { data: entries } = await getAuditLog(1, 100);
    return (
      <>
        {header}
        <AuditLogGrid entries={entries} />
      </>
    );
  } catch (error) {
    if (isPlanError(error)) {
      return (
        <>
          {header}
          <UpgradePrompt message={error.message} />
        </>
      );
    }
    throw error;
  }
}
