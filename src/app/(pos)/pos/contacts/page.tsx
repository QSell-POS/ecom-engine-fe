import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { denyUnless } from "@/lib/api/rbac/access";
import { getCustomers } from "@/lib/api/customer/service";
import { ContactsList } from "@/components/pos/ContactsList";

export const metadata: Metadata = { title: "POS Contacts" };

export default async function PosContactsPage() {
  const denied = await denyUnless("pos:view");
  if (denied) return denied;

  const customersRes = await getCustomers();

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-16">
      <PageHeader title="Contacts" description="Customer and supplier directory with quick-create." />
      <ContactsList customers={customersRes.data} />
    </div>
  );
}
