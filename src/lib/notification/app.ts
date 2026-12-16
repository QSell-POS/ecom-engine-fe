export type NotificationAppKey = "commerce" | "pos" | "inventory" | "crm" | "other";

const APP_LABELS: Record<NotificationAppKey, string> = {
  commerce: "Commerce",
  pos: "POS",
  inventory: "Inventory",
  crm: "CRM",
  other: "Other",
};

function sourceKey(sourceDocumentType: string | null, type?: string | null): string {
  if (sourceDocumentType) return sourceDocumentType.toLowerCase();
  if (type) return type.toLowerCase().split(".")[0] ?? "";
  return "";
}

/** Resolves which app a notification belongs to from its source document (or event type). */
export function notificationAppKey(sourceDocumentType: string | null, type?: string | null): NotificationAppKey {
  const key = sourceKey(sourceDocumentType, type);
  if (key === "order" || key === "order_return" || key === "payment" || key === "discount") return "commerce";
  if (
    key === "pos_sale" ||
    key === "pos" ||
    key === "shift" ||
    key === "credit_note" ||
    key === "debit_note" ||
    key === "purchase" ||
    key === "held_cart"
  ) {
    return "pos";
  }
  if (key === "inventory" || key === "product" || key === "warehouse" || key.startsWith("supplier")) return "inventory";
  if (key === "contact" || key === "customer" || key === "loyalty" || key === "review" || key === "chat") return "crm";
  return "other";
}

export function notificationAppLabel(sourceDocumentType: string | null, type?: string | null): string {
  return APP_LABELS[notificationAppKey(sourceDocumentType, type)];
}

/** In-app destination for a notification's source document, when one exists. */
export function notificationHref(sourceDocumentType: string | null, id: string | null): string | null {
  if (!sourceDocumentType || !id) return null;
  switch (sourceDocumentType) {
    case "pos_sale":
      return `/pos/sales/${id}`;
    case "shift":
      return `/pos/shift/${id}`;
    case "order":
      return `/orders?open=${id}`;
    case "credit_note":
      return `/pos/sales/returns`;
    case "purchase":
      return `/pos/purchases`;
    default:
      return null;
  }
}
