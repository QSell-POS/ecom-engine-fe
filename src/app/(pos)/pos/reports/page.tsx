import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getRegisters, getRegisterShifts, getShiftSales } from "@/lib/api/pos/service";
import { getIrdSyncStatus } from "@/lib/api/pos/service";
import { PosReports } from "@/components/pos/PosReports";
import type { Shift, PosSale } from "@/lib/api/pos/types";

export const metadata: Metadata = { title: "POS Reports" };

export default async function PosReportsPage() {
  const denied = await denyUnless("pos:view");
  if (denied) return denied;

  const [registers, irdStatus] = await Promise.all([getRegisters(), getIrdSyncStatus()]);
  const allShifts: Shift[] = [];
  const allSales: PosSale[] = [];
  for (const register of registers) {
    const shifts = await getRegisterShifts(register.id);
    allShifts.push(...shifts);
    for (const shift of shifts) {
      const sales = await getShiftSales(shift.id);
      allSales.push(...sales);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="POS Reports" description="Shift summaries, daily cash, staff accountability, and IRD sync monitor." />
      <PosReports shifts={allShifts} sales={allSales} irdStatus={irdStatus} />
    </div>
  );
}
