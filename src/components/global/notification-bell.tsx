"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BellIcon, CheckCheckIcon } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { notificationAppKey, notificationAppLabel, notificationHref } from "@/lib/notification/app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications();

  // Group by the app the notification came from, keeping most-recent order.
  const groups = notifications.reduce<{ key: string; label: string; items: typeof notifications }[]>((acc, n) => {
    const key = notificationAppKey(n.sourceDocumentType, n.type);
    const existing = acc.find((g) => g.key === key);
    if (existing) existing.items.push(n);
    else acc.push({ key, label: notificationAppLabel(n.sourceDocumentType, n.type), items: [n] });
    return acc;
  }, []);

  function handleClick(n: (typeof notifications)[number]) {
    if (!n.readAt) markRead(n.id);
    const href = notificationHref(n.sourceDocumentType, n.sourceDocumentId);
    if (href) {
      setOpen(false);
      router.push(href);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <BellIcon className="size-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px]"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-4 py-2">
          <span className="text-sm font-medium">Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs" onClick={markAllRead}>
              <CheckCheckIcon className="mr-1 size-3" />
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="max-h-80">
          {loading && (
            <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>
          )}
          {!loading && notifications.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">No notifications</div>
          )}
          {groups.map((group) => (
            <div key={group.key}>
              <div className="bg-muted/50 px-4 py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {group.label}
              </div>
              {group.items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleClick(n)}
                  className={`flex w-full flex-col gap-0.5 border-b px-4 py-2.5 text-left transition-colors hover:bg-accent ${
                    !n.readAt ? "bg-accent/40" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {!n.readAt && <span className="size-1.5 shrink-0 rounded-full bg-primary" />}
                    <span className="text-sm font-medium leading-tight">{n.title}</span>
                  </div>
                  <span className="text-xs text-muted-foreground line-clamp-2">{n.body}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
