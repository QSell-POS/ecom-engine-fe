import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getRegisters, getRegisterShifts, getShiftSales } from "@/lib/api/pos/service";
import { SalesReturnForm } from "@/components/pos/SalesReturnForm";
import type { PosSale } from "@/lib/api/pos/types";

export const metadata: Metadata = { title: "Sales Returns" };

export default async function SalesReturnsPage() {
  const denied = await denyUnless("pos_returns:view");
  if (denied) return denied;

  const registers = await getRegisters();
  const allSales: PosSale[] = [];
  for (const register of registers) {
    const shifts = await getRegisterShifts(register.id);
    for (const shift of shifts) {
      const sales = await getShiftSales(shift.id);
      allSales.push(...sales);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Sales Returns" description="Process returns: lookup bill, select items, issue credit note." />
      <SalesReturnForm sales={allSales} />
    </div>
  );
}
