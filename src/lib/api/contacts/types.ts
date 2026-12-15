export type ContactRole = "customer" | "supplier" | "lead";

export interface Contact {
  id: string;
  name: string;
  businessName: string | null;
  phone: string | null;
  email: string | null;
  type: "person" | "business";
  roles: ContactRole[];
  tags: string[];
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
