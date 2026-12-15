import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getRegisters, getRegisterShifts } from "@/lib/api/pos/service";
import { ShiftsList } from "@/components/pos/ShiftsList";

export const metadata: Metadata = { title: "Shifts" };

export default async function ShiftsPage() {
  const denied = await denyUnless("shifts:view");
  if (denied) return denied;

  const registers = await getRegisters();
  const shiftsByRegister: Record<string, Awaited<ReturnType<typeof getRegisterShifts>>> = {};
  await Promise.all(
    registers.map(async (r) => {
      shiftsByRegister[r.id] = await getRegisterShifts(r.id);
    }),
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Shifts" description="Open, close, and manage register shifts." />
      <ShiftsList registers={registers} shiftsByRegister={shiftsByRegister} />
    </div>
  );
}
