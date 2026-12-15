import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getRegisters, getRegisterShifts, getShiftSales } from "@/lib/api/pos/service";
import { SalesHistory } from "@/components/pos/SalesHistory";
import type { PosSale } from "@/lib/api/pos/types";

export const metadata: Metadata = { title: "Sales History" };

export default async function SalesPage() {
  const denied = await denyUnless("pos:view");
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
  allSales.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Sales History" description="View past sales, filter by date, cashier, customer, or payment method." />
      <SalesHistory sales={allSales} />
    </div>
  );
}
