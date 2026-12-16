import "server-only";
import { apiClient } from "@/lib/api/client";
import type { NotificationCounts, NotificationList } from "./types";
import { NOTIFICATIONS_TAG } from "./constants";

export async function getNotifications(params?: { page?: number; limit?: number }) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();
  return apiClient<NotificationList>(`/admin/notifications${query ? `?${query}` : ""}`, {
    auth: "owner",
    tags: [NOTIFICATIONS_TAG],
    revalidate: false,
  });
}

export async function getNotificationCounts() {
  return apiClient<NotificationCounts>("/admin/notifications/counts", {
    auth: "owner",
    tags: [NOTIFICATIONS_TAG],
    revalidate: false,
  });
}

export async function markNotificationRead(id: string) {
  // The API updates the row in place and returns an empty envelope.
  return apiClient<null>(`/admin/notifications/${id}/read`, {
    method: "PUT",
    auth: "owner",
  });
}

export async function markAllNotificationsRead() {
  return apiClient<null>("/admin/notifications/read-all", {
    method: "POST",
    auth: "owner",
  });
}
