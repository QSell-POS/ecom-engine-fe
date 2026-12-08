import { redirect } from "next/navigation";
import { getPlatformToken } from "@/lib/api/subscription/action";
import { getAllPlans, listTenants } from "@/lib/api/subscription/service";
import { TenantsPageClient } from "./TenantsPageClient";

export default async function TenantsPage() {
  const token = await getPlatformToken();
  if (!token) redirect("/platform/login");

  const [tenants, plans] = await Promise.all([listTenants(token), getAllPlans(token)]);

  return (
    <TenantsPageClient
      tenants={Array.isArray(tenants) ? tenants : []}
      plans={Array.isArray(plans) ? plans : []}
    />
  );
}
