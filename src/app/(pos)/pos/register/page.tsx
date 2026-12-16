import type { Metadata } from "next";
import { denyUnless } from "@/lib/api/rbac/access";
import { getRegisters } from "@/lib/api/pos/service";
import { getProductsAdmin } from "@/lib/api/product/service";
import { getEffectiveFeatureToggles } from "@/lib/api/feature-toggle/service";
import { RegisterPicker } from "@/components/pos/RegisterPicker";

export const metadata: Metadata = { title: "POS Register" };

export default async function RegisterPage() {
  const denied = await denyUnless("pos:sell");
  if (denied) return denied;

  const [registers, productsRes, toggles] = await Promise.all([
    getRegisters(),
    getProductsAdmin(),
    getEffectiveFeatureToggles().catch(() => null),
  ]);

  const activeRegisters = registers.filter((r) => r.isActive);

  if (activeRegisters.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">No active registers. Configure one in POS Settings.</p>
      </div>
    );
  }

  return (
    <RegisterPicker
      registers={activeRegisters}
      products={productsRes.data}
      registerSessionsEnabled={toggles?.register_sessions === true}
    />
  );
}
