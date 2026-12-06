import { redirect } from "next/navigation";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { getAllPlans } from "@/lib/api/subscription/service";
import { SeedPlansButton } from "./SeedPlansButton";

export default async function SeedPlansPage() {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  const existing = await getAllPlans(token);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Seed Plans</h1>
      <p className="text-sm text-muted-foreground">
        This will create the Starter, Growth, and Pro plans if they don&apos;t already exist.
        The existing Free plan will not be modified.
      </p>
      <p className="text-sm">
        Existing plans: {existing.map((p) => p.name).join(", ") || "None"}
      </p>
      <SeedPlansButton existingSlugs={existing.map((p) => p.slug)} />
    </div>
  );
}
