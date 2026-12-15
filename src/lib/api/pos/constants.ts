export const POS_TAG = "pos";
export const POS_REGISTERS_TAG = "pos-registers";
export const POS_SHIFTS_TAG = "pos-shifts";
export const POS_SALES_TAG = "pos-sales";
export const POS_PURCHASES_TAG = "pos-purchases";

export const POS_ROUTES = {
  root: "/pos/register",
  register: "/pos/register",
  sales: "/pos/sales",
  salesReturns: "/pos/sales/returns",
  purchases: "/pos/purchases",
  purchaseReturns: "/pos/purchases/returns",
  products: "/pos/products",
  contacts: "/pos/contacts",
  shift: "/pos/shift",
  reports: "/pos/reports",
  settings: "/pos/settings",
} as const;
