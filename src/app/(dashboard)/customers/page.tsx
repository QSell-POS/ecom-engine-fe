import type { Metadata } from "next";
import { CreateCustomerButton } from "@/components/customer/CustomerFormDialog";
import { CustomersGrid } from "@/components/customer/CustomersGrid";
import { ContactList } from "@/components/contact/contact-list";
import { PageHeader } from "@/components/common/PageHeader";
import { getCustomers } from "@/lib/api/customer/service";
import { getContacts } from "@/lib/api/contacts/service";
import { loadAllPages } from "@/lib/api/shared/types";
import { denyUnless } from "@/lib/api/rbac/access";
import { Can } from "@/components/auth/PermissionsProvider";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage() {
  const denied = await denyUnless("customers:view");
  if (denied) return denied;

  const [customers, contacts] = await Promise.all([
    loadAllPages(getCustomers),
    wrap(getContacts({ limit: 100 })),
  ]);

  return (
    <>
      <PageHeader title="Customers" description="Everyone who shops with you, and what they have spent." actions={<Can I="customers:create"><CreateCustomerButton /></Can>} />

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Contacts</h2>
          <p className="text-sm text-muted-foreground">
            One directory for customers, suppliers and leads — storefront shoppers are linked here automatically.
          </p>
        </div>
        <Can I="contacts:view" fallback={<p className="text-sm text-muted-foreground">You don&apos;t have permission to view contacts.</p>}>
          <ContactList contacts={contacts} />
        </Can>
      </section>

      <section className="mt-10 space-y-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Storefront customers</h2>
          <p className="text-sm text-muted-foreground">Shopper accounts, addresses and order history.</p>
        </div>
        <CustomersGrid customers={customers} />
      </section>
    </>
  );
}

async function wrap<T>(promise: Promise<T[]>): Promise<T[]> {
  try {
    return await promise;
  } catch {
    return [];
  }
}
