export interface Notification {
  id: string;
  recipientId: string;
  type: string;
  title: string;
  body: string;
  sourceDocumentType: string | null;
  sourceDocumentId: string | null;
  channel: "in_app" | "email";
  readAt: string | null;
  createdAt: string;
}

export interface NotificationCounts {
  total: number;
  unread: number;
}

export interface NotificationList {
  data: Notification[];
  total: number;
  page: number;
  limit: number;
}
