export type ContactRole = "customer" | "supplier" | "lead";

export interface Contact {
  id: string;
  name: string;
  businessName: string | null;
  phone: string | null;
  email: string | null;
  type: "person" | "business";
  roles: ContactRole[];
  tags: string[] | null;
  notes?: string | null;
  creditLimit: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactWithBalances extends Contact {
  dueBalance?: number;
  storeCreditBalance?: number;
  loyaltyPoints?: number;
}

export interface SupplierProfile {
  id?: string;
  contactId: string;
  companyName: string | null;
  pan: string | null;
  paymentTerms: string | null;
  leadTimeDays: number | null;
  bankDetails: Record<string, unknown> | null;
}

export interface ContactInput {
  name: string;
  phone?: string;
  email?: string;
  businessName?: string;
  type?: "person" | "business";
  roles?: ContactRole[];
  notes?: string;
  isActive?: boolean;
}
